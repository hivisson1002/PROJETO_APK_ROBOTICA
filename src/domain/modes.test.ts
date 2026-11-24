import { describe, expect, it } from "vitest";
import { CATALOGO, getModeOptions, getSteps } from "../data/catalogo";
import { calculateStepProgress } from "./progress";

describe("modos de orientação", () => {
  it("ordena os modos do maior para o menor suporte", () => {
    expect(getModeOptions("color")).toEqual([
      { mode: 1, label: "MODO 1", description: "MAIOR SUPORTE", supportSymbols: 3, stepCount: 55 },
      { mode: 2, label: "MODO 2", description: "SUPORTE INTERMEDIÁRIO", supportSymbols: 2, stepCount: 29 },
      { mode: 3, label: "MODO 3", description: "MENOR SUPORTE", supportSymbols: 1, stepCount: 16 },
    ]);
    expect(getSteps("color", 1).some((step) => step.isMicroStep)).toBe(true);
    expect(getSteps("color", 3).some((step) => step.isMicroStep)).toBe(false);
  });

  it.each(CATALOGO.map(({ id }) => id))(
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
