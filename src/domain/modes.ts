import type { Mode } from "../types";

export const MODE_ORDER: readonly Mode[] = [1, 2, 3];

export const MODE_DETAILS: Record<
  Mode,
  { label: string; description: string; supportSymbols: number }
> = {
  1: { label: "MODO 1", description: "MAIOR ORIENTAÇÃO", supportSymbols: 3 },
  2: { label: "MODO 2", description: "ORIENTAÇÃO INTERMEDIÁRIA", supportSymbols: 2 },
  3: { label: "MODO 3", description: "MENOR ORIENTAÇÃO", supportSymbols: 1 },
};
