import { Capacitor } from "@capacitor/core";
import { CapacitorSQLite, SQLiteConnection, type SQLiteDBConnection } from "@capacitor-community/sqlite";
import type { Mode, ProjectId } from "../domain/models";
import type { GuideNavigationMode } from "../presentation/stepSwipe";

export interface Settings {
  sound: boolean;
  captions: boolean;
  navigation: GuideNavigationMode;
}

export interface Session {
  id: number;
  projectId: ProjectId;
  mode: Mode;
  stepIndex: number;
  groupIndex: number;
  checkedUnitIds: string[];
}

const databaseName = "montagem_guiada";
const sqlite = new SQLiteConnection(CapacitorSQLite);
let connection: Promise<SQLiteDBConnection> | undefined;
let queue: Promise<unknown> = Promise.resolve();

async function openDatabase() {
  if (Capacitor.getPlatform() === "web") {
    const { defineCustomElements } = await import("jeep-sqlite/loader");
    defineCustomElements(window);
    await customElements.whenDefined("jeep-sqlite");
    const element = document.createElement("jeep-sqlite");
    element.setAttribute("wasm-path", `${import.meta.env.BASE_URL}assets`);
    document.body.appendChild(element);
    await sqlite.initWebStore();
  }
  const db = await sqlite.createConnection(databaseName, false, "no-encryption", 1, false);
  await db.open();
  await db.execute(`
    CREATE TABLE IF NOT EXISTS sessoes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      projeto TEXT NOT NULL,
      modo INTEGER NOT NULL CHECK (modo BETWEEN 1 AND 3),
      passo INTEGER NOT NULL DEFAULT 0,
      grupo INTEGER NOT NULL DEFAULT 0,
      situacao TEXT NOT NULL CHECK (situacao IN ('andamento', 'concluida', 'descartada'))
    );
    CREATE UNIQUE INDEX IF NOT EXISTS sessao_ativa ON sessoes(projeto, modo) WHERE situacao = 'andamento';
    CREATE TABLE IF NOT EXISTS pecas_marcadas (
      sessao_id INTEGER NOT NULL REFERENCES sessoes(id) ON DELETE CASCADE,
      peca_id TEXT NOT NULL,
      PRIMARY KEY (sessao_id, peca_id)
    );
    CREATE TABLE IF NOT EXISTS configuracoes (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      som INTEGER NOT NULL,
      legendas INTEGER NOT NULL,
      navegacao TEXT NOT NULL CHECK (navegacao IN ('buttons', 'gestures'))
    );
  `);
  if (Capacitor.getPlatform() === "web") await sqlite.saveToStore(databaseName);
  return db;
}

// Todas as operações são ordenadas, inclusive leitura após gravação.
function operation<T>(fn: (db: SQLiteDBConnection) => Promise<T>, write = false): Promise<T> {
  const next = queue.then(async () => {
    connection ??= openDatabase();
    const db = await connection;
    const result = await fn(db);
    if (write && Capacitor.getPlatform() === "web") await sqlite.saveToStore(databaseName);
    return result;
  });
  queue = next.catch(() => undefined);
  return next;
}

export const storage = {
  loadSettings: () => operation(async (db): Promise<Settings> => {
    const row = (await db.query("SELECT som, legendas, navegacao FROM configuracoes WHERE id = 1")).values?.[0];
    return row ? { sound: row.som === 1, captions: row.legendas === 1, navigation: row.navegacao === "gestures" ? "gestures" : "buttons" }
      : { sound: true, captions: true, navigation: "buttons" };
  }),
  saveSettings: (settings: Settings) => operation(async (db) => {
    await db.run("INSERT OR REPLACE INTO configuracoes (id, som, legendas, navegacao) VALUES (1, ?, ?, ?)",
      [Number(settings.sound), Number(settings.captions), settings.navigation]);
  }, true),
  findSession: (projectId: ProjectId, mode: Mode) => operation(async (db): Promise<Session | null> => {
    const row = (await db.query("SELECT id, passo, grupo FROM sessoes WHERE projeto = ? AND modo = ? AND situacao = 'andamento'", [projectId, mode])).values?.[0];
    if (!row) return null;
    const parts = (await db.query("SELECT peca_id FROM pecas_marcadas WHERE sessao_id = ?", [row.id])).values ?? [];
    return { id: row.id, projectId, mode, stepIndex: row.passo, groupIndex: row.grupo, checkedUnitIds: parts.map((part) => part.peca_id) };
  }),
  createSession: (projectId: ProjectId, mode: Mode) => operation(async (db): Promise<Session> => {
    const result = await db.run("INSERT INTO sessoes (projeto, modo, situacao) VALUES (?, ?, 'andamento')", [projectId, mode]);
    const id = result.changes?.lastId;
    if (id === undefined || id < 1) throw new Error("Não foi possível criar a sessão.");
    return { id, projectId, mode, stepIndex: 0, groupIndex: 0, checkedUnitIds: [] };
  }, true),
  restartSession: (session: Session) => operation(async (db): Promise<Session> => {
    const result = await db.executeSet([
      { statement: "UPDATE sessoes SET situacao = 'descartada' WHERE id = ? AND situacao = 'andamento'", values: [session.id] },
      { statement: "INSERT INTO sessoes (projeto, modo, situacao) VALUES (?, ?, 'andamento')", values: [session.projectId, session.mode] },
    ], true);
    const id = result.changes?.lastId;
    if (id === undefined || id < 1) throw new Error("Não foi possível reiniciar a sessão.");
    return { id, projectId: session.projectId, mode: session.mode, stepIndex: 0, groupIndex: 0, checkedUnitIds: [] };
  }, true),
  saveProgress: (session: Session) => operation(async (db) => {
    await db.executeSet([
      { statement: "UPDATE sessoes SET passo = ?, grupo = ? WHERE id = ? AND situacao = 'andamento'", values: [session.stepIndex, session.groupIndex, session.id] },
      { statement: "DELETE FROM pecas_marcadas WHERE sessao_id = ?", values: [session.id] },
      ...session.checkedUnitIds.map((id) => ({ statement: "INSERT INTO pecas_marcadas (sessao_id, peca_id) VALUES (?, ?)", values: [session.id, id] })),
    ], true);
  }, true),
  finishSession: (id: number, status: "concluida" | "descartada") => operation(async (db) => {
    await db.run("UPDATE sessoes SET situacao = ? WHERE id = ? AND situacao = 'andamento'", [status, id]);
  }, true),
};
