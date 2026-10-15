import { describe, expect, it } from "vitest";
import { getModeOptions, getSteps } from "../data/projects";
import { calculateStepProgress } from "./progress";

describe("modos de orientação", () => {
  it("ordena os modos do maior para o menor suporte", () => {
    expect(getModeOptions("color")).toEqual([
      { mode: 1, label: "MODO 1", description: "MAIOR ORIENTAÇÃO", supportSymbols: 3, stepCount: 17 },
      { mode: 2, label: "MODO 2", description: "ORIENTAÇÃO INTERMEDIÁRIA", supportSymbols: 2, stepCount: 15 },
      { mode: 3, label: "MODO 3", description: "MENOR ORIENTAÇÃO", supportSymbols: 1, stepCount: 13 },
    ]);
    expect(getSteps("color", 1).some((step) => step.isMicroStep)).toBe(true);
    expect(getSteps("color", 3).some((step) => step.isMicroStep)).toBe(false);
  });

  it.each(["color", "excavator"] as const)(
    "usa no botão a mesma contagem do progresso de %s",
    (project) => {
      for (const option of getModeOptions(project)) {
        const steps = getSteps(project, option.mode);
        expect(option.stepCount).toBe(
          calculateStepProgress(steps, steps.length - 1).assemblyTotal,
        );
      }
    },
  );
});
