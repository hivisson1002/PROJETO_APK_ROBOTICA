import { describe, expect, it, vi } from "vitest";

// O adaptador de teste executa o SQL real em SQLite, sem carregar o plugin Android.
vi.mock("@capacitor/core", () => ({ Capacitor: { getPlatform: () => "android" } }));
vi.mock("@capacitor-community/sqlite", async () => {
  // sql.js já é uma dependência do jeep-sqlite e não depende do plugin nativo.
  // @ts-expect-error O pacote sql.js não fornece declarações TypeScript.
  const { default: initSqlJs } = await import("sql.js/dist/sql-asm.js");
  const SQL = await initSqlJs();
  const database = new SQL.Database();
  const run = (statement: string, values: (string | number)[] = []) => {
    database.run(statement, values);
    return { changes: { lastId: database.exec("SELECT last_insert_rowid()")[0].values[0][0] as number } };
  };
  return {
    CapacitorSQLite: {},
    SQLiteConnection: class {
      async createConnection() {
        return {
          open: async () => {},
          execute: async (sql: string) => database.exec(sql),
          query: async (sql: string, values: (string | number)[] = []) => {
            const result = database.exec(sql, values)[0];
            return { values: result ? result.values.map((row: unknown[]) => Object.fromEntries(result.columns.map((name: string, index: number) => [name, row[index]]))) : [] };
          },
          run: async (sql: string, values: (string | number)[] = []) => run(sql, values),
          executeSet: async (statements: { statement: string; values: (string | number)[] }[]) => {
            database.exec("BEGIN");
            try {
              let result = { changes: { lastId: 0 } };
              for (const item of statements) result = run(item.statement, item.values);
              database.exec("COMMIT");
              return result;
            } catch (error) { database.exec("ROLLBACK"); throw error; }
          },
        };
      }
    },
  };
});

import { storage } from "./storage";

describe("persistência SQLite", () => {
  it("guarda configurações e sessões independentes, restaura peças, reinicia e conclui", async () => {
    expect(await storage.loadSettings()).toEqual({ sound: true, captions: true, navigation: "buttons" });
    await storage.saveSettings({ sound: false, captions: false, navigation: "gestures" });
    expect(await storage.loadSettings()).toEqual({ sound: false, captions: false, navigation: "gestures" });

    const first = await storage.createSession("color", 1);
    const other = await storage.createSession("color", 2);
    await expect(storage.createSession("color", 1)).rejects.toThrow();
    // Uma falha não pode bloquear a fila de gravações posteriores.
    await storage.saveProgress({ ...first, stepIndex: 8, groupIndex: 2, checkedUnitIds: ["eixo:0", "viga:1"] });
    expect(await storage.findSession("color", 1)).toEqual({ ...first, stepIndex: 8, groupIndex: 2, checkedUnitIds: ["eixo:0", "viga:1"] });
    expect(await storage.findSession("color", 2)).toEqual(other);
    await storage.saveProgress({ ...first, stepIndex: 3, groupIndex: 1, checkedUnitIds: ["viga:1"] });
    expect((await storage.findSession("color", 1))?.checkedUnitIds).toEqual(["viga:1"]);

    const restarted = await storage.restartSession(first);
    expect(restarted.id).not.toBe(first.id);
    expect(await storage.findSession("color", 1)).toEqual(restarted);
    await storage.finishSession(restarted.id, "concluida");
    expect(await storage.findSession("color", 1)).toBeNull();
    expect(await storage.findSession("color", 2)).toEqual(other);
  });
});
