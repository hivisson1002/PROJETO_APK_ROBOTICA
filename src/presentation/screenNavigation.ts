import type { ScreenName } from "./types";

// Abrir ou cancelar a confirmação não representa uma troca de tela da montagem.
export function keepsGuideVisible(current: ScreenName, next: ScreenName): boolean {
  return (current === "guide" && next === "assembly-exit")
    || (current === "assembly-exit" && next === "guide");
}
