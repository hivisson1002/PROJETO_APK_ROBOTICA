import { describe, expect, it, vi } from "vitest";

const probe = vi.hoisted(() => ({
  counts: (): number[] => { throw new Error("Banco de teste ainda não inicializado"); },
}));

// O adaptador de teste executa o SQL real em SQLite, sem carregar o plugin Android.
vi.mock("@capacitor/core", () => ({ Capacitor: { getPlatform: () => "android" } }));
vi.mock("@capacitor-community/sqlite", async () => {
  // A versão asm.js executa o SQL em memória sem carregar o WASM.
  // @ts-expect-error O pacote sql.js não fornece declarações TypeScript.
  const { default: initSqlJs } = await import("sql.js/dist/sql-asm.js");
  const SQL = await initSqlJs();
  const database = new SQL.Database();
  probe.counts = () => ["sessoes", "pecas_marcadas", "configuracoes", "atividade_local"].map((table) =>
    Number(database.exec(`SELECT COUNT(*) FROM ${table}`)[0].values[0][0]));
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

import { localDataActivity, settingsStorage, sqliteSessionRepository as sessions } from "./storage";

describe("persistência SQLite", () => {
  it("guarda configurações e sessões independentes, restaura peças, reinicia e conclui", async () => {
    expect(await settingsStorage.loadSettings()).toEqual({ sound: true, captions: true, navigation: "buttons" });
    await settingsStorage.saveSettings({ sound: false, captions: false, navigation: "gestures" });
    expect(await settingsStorage.loadSettings()).toEqual({ sound: false, captions: false, navigation: "gestures" });

    const first = await sessions.createSession("color", 1);
    const other = await sessions.createSession("color", 2);
    await expect(sessions.createSession("color", 1)).rejects.toThrow();
    // Uma falha não pode bloquear a fila de gravações posteriores.
    await sessions.saveProgress({ ...first, stepIndex: 8, groupIndex: 2, checkedUnitIds: ["eixo:0", "viga:1"] });
    expect(await sessions.findSession("color", 1)).toEqual({ ...first, stepIndex: 8, groupIndex: 2, checkedUnitIds: ["eixo:0", "viga:1"] });
    expect(await sessions.findSession("color", 2)).toEqual(other);
    await sessions.saveProgress({ ...first, stepIndex: 3, groupIndex: 1, checkedUnitIds: ["viga:1"] });
    expect((await sessions.findSession("color", 1))?.checkedUnitIds).toEqual(["viga:1"]);

    const restarted = await sessions.restartSession(first);
    expect(restarted.id).not.toBe(first.id);
    expect(await sessions.findSession("color", 1)).toEqual(restarted);
    await sessions.finishSession(restarted.id, "concluida");
    expect(await sessions.findSession("color", 1)).toBeNull();
    expect(await sessions.findSession("color", 2)).toEqual(other);
  });

  it("renova o prazo ao interagir e limpa sessões, peças e preferências no limite exato", async () => {
    const minute = 60_000;
    const firstUse = 1_800_000_000_000;
    const lastUse = firstUse + 10 * minute;
    const due = lastUse + 50 * minute;
    const session = await sessions.createSession("color", 3);
    const progress = { ...session, stepIndex: 6, groupIndex: 1, checkedUnitIds: ["eixo:0"] };
    await sessions.saveProgress(progress);
    await settingsStorage.saveSettings({ sound: false, captions: false, navigation: "gestures" });

    // Bancos de versões anteriores ainda não têm horário de último uso.
    expect(await localDataActivity.check(firstUse, true)).toEqual({ expired: false, expiresAt: firstUse + 50 * minute });
    expect(await localDataActivity.check(lastUse, true)).toEqual({ expired: false, expiresAt: due });
    expect(await localDataActivity.check(due - 1, false)).toEqual({ expired: false, expiresAt: due });
    expect(await sessions.findSession("color", 3)).toEqual(progress);
    expect(await settingsStorage.loadSettings()).toEqual({ sound: false, captions: false, navigation: "gestures" });

    expect(await localDataActivity.check(due, false)).toEqual({ expired: true, expiresAt: null });
    await sessions.saveProgress(progress); // Uma gravação tardia não recria peças órfãs.
    expect(probe.counts()).toEqual([0, 0, 0, 0]);
    expect(await sessions.findSession("color", 3)).toBeNull();
    expect(await settingsStorage.loadSettings()).toEqual({ sound: true, captions: true, navigation: "buttons" });
  });

  it("descarta dados expirados antes de carregar o app reaberto e inicia um novo prazo", async () => {
    const inactivePeriod = 50 * 60_000;
    const openedAt = 1_800_010_000_000;
    await localDataActivity.check(openedAt, true);
    await sessions.createSession("color", 1);
    await settingsStorage.saveSettings({ sound: true, captions: false, navigation: "buttons" });

    const reopenedAt = openedAt + inactivePeriod + 1;
    expect(await localDataActivity.check(reopenedAt, true)).toEqual({ expired: true, expiresAt: reopenedAt + inactivePeriod });
    expect(await sessions.findSession("color", 1)).toBeNull();
    expect(await settingsStorage.loadSettings()).toEqual({ sound: true, captions: true, navigation: "buttons" });
  });
});
