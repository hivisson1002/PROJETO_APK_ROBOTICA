import type { Mode } from "../domain/models";

export interface Session {
  id: number;
  projectId: string;
  mode: Mode;
  stepIndex: number;
  groupIndex: number;
  checkedUnitIds: string[];
}

export interface SessionRepository {
  findSession(projectId: string, mode: Mode): Promise<Session | null>;
  createSession(projectId: string, mode: Mode): Promise<Session>;
  restartSession(session: Session): Promise<Session>;
  saveProgress(session: Session): Promise<void>;
  finishSession(id: number, status: "concluida" | "descartada"): Promise<void>;
}
