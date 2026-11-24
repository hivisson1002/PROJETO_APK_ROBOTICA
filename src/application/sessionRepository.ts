import type { Mode, ProjectId } from "../domain/models";

export interface Session {
  id: number;
  projectId: ProjectId;
  mode: Mode;
  stepIndex: number;
  groupIndex: number;
  checkedUnitIds: string[];
}

export interface SessionRepository {
  findSession(projectId: ProjectId, mode: Mode): Promise<Session | null>;
  createSession(projectId: ProjectId, mode: Mode): Promise<Session>;
  restartSession(session: Session): Promise<Session>;
  saveProgress(session: Session): Promise<void>;
  finishSession(id: number, status: "concluida" | "descartada"): Promise<void>;
}
