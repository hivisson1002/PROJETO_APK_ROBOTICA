import { Capacitor } from "@capacitor/core";
import { CapacitorSQLite, SQLiteConnection, type SQLiteDBConnection } from "@capacitor-community/sqlite";
import type { Session, SessionRepository } from "../application/sessionRepository";
import type { GuideNavigationMode } from "../presentation/stepSwipe";

export interface Settings {
  sound: boolean;
  captions: boolean;
  navigation: GuideNavigationMode;
}

export const defaultSettings: Settings = { sound: true, captions: true, navigation: "buttons" };
const inactivityMs = 50 * 60 * 1000;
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
    CREATE TABLE IF NOT EXISTS atividade_local (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      ultimo_uso INTEGER NOT NULL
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

export const settingsStorage = {
  loadSettings: () => operation(async (db): Promise<Settings> => {
    const row = (await db.query("SELECT som, legendas, navegacao FROM configuracoes WHERE id = 1")).values?.[0];
    return row ? { sound: row.som === 1, captions: row.legendas === 1, navigation: row.navegacao === "gestures" ? "gestures" : "buttons" }
      : defaultSettings;
  }),
  saveSettings: (settings: Settings) => operation(async (db) => {
    await db.run("INSERT OR REPLACE INTO configuracoes (id, som, legendas, navegacao) VALUES (1, ?, ?, ?)",
      [Number(settings.sound), Number(settings.captions), settings.navigation]);
  }, true),
};

export const localDataActivity = {
  check: (now: number, recordActivity: boolean) => operation(async (db) => {
    const lastActivity: number | undefined = (await db.query(
      "SELECT ultimo_uso FROM atividade_local WHERE id = 1",
    )).values?.[0]?.ultimo_uso;
    const expiresAt = lastActivity === undefined ? null : lastActivity + inactivityMs;
    const expired = expiresAt !== null && now >= expiresAt;
    const record = {
      statement: "INSERT OR REPLACE INTO atividade_local (id, ultimo_uso) VALUES (1, ?)",
      values: [now],
    };

    if (expired) {
      await db.executeSet([
        { statement: "DELETE FROM pecas_marcadas", values: [] },
        { statement: "DELETE FROM sessoes", values: [] },
        { statement: "DELETE FROM configuracoes", values: [] },
        recordActivity ? record : { statement: "DELETE FROM atividade_local WHERE id = 1", values: [] },
      ], true);
    } else if (recordActivity) {
      await db.run(record.statement, record.values);
    }

    return { expired, expiresAt: recordActivity ? now + inactivityMs : expired ? null : expiresAt };
  }, true),
};

export const sqliteSessionRepository: SessionRepository = {
  findSession: (projectId, mode) => operation(async (db): Promise<Session | null> => {
    const row = (await db.query("SELECT id, passo, grupo FROM sessoes WHERE projeto = ? AND modo = ? AND situacao = 'andamento'", [projectId, mode])).values?.[0];
    if (!row) return null;
    const parts = (await db.query("SELECT peca_id FROM pecas_marcadas WHERE sessao_id = ?", [row.id])).values ?? [];
    return { id: row.id, projectId, mode, stepIndex: row.passo, groupIndex: row.grupo, checkedUnitIds: parts.map((part) => part.peca_id) };
  }),
  createSession: (projectId, mode) => operation(async (db): Promise<Session> => {
    const result = await db.run("INSERT INTO sessoes (projeto, modo, situacao) VALUES (?, ?, 'andamento')", [projectId, mode]);
    const id = result.changes?.lastId;
    if (id === undefined || id < 1) throw new Error("Não foi possível criar a sessão.");
    return { id, projectId, mode, stepIndex: 0, groupIndex: 0, checkedUnitIds: [] };
  }, true),
  restartSession: (session) => operation(async (db): Promise<Session> => {
    const result = await db.executeSet([
      { statement: "UPDATE sessoes SET situacao = 'descartada' WHERE id = ? AND situacao = 'andamento'", values: [session.id] },
      { statement: "INSERT INTO sessoes (projeto, modo, situacao) VALUES (?, ?, 'andamento')", values: [session.projectId, session.mode] },
    ], true);
    const id = result.changes?.lastId;
    if (id === undefined || id < 1) throw new Error("Não foi possível reiniciar a sessão.");
    return { id, projectId: session.projectId, mode: session.mode, stepIndex: 0, groupIndex: 0, checkedUnitIds: [] };
  }, true),
  saveProgress: (session) => operation(async (db) => {
    await db.executeSet([
      { statement: "UPDATE sessoes SET passo = ?, grupo = ? WHERE id = ? AND situacao = 'andamento'", values: [session.stepIndex, session.groupIndex, session.id] },
      { statement: "DELETE FROM pecas_marcadas WHERE sessao_id = ?", values: [session.id] },
      ...session.checkedUnitIds.map((id) => ({
        statement: `INSERT INTO pecas_marcadas (sessao_id, peca_id)
          SELECT ?, ? WHERE EXISTS (SELECT 1 FROM sessoes WHERE id = ? AND situacao = 'andamento')`,
        values: [session.id, id, session.id],
      })),
    ], true);
  }, true),
  finishSession: (id, status) => operation(async (db) => {
    await db.run("UPDATE sessoes SET situacao = ? WHERE id = ? AND situacao = 'andamento'", [status, id]);
  }, true),
};
