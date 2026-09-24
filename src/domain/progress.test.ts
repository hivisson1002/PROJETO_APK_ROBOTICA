import { describe, expect, it } from "vitest";
import { getSteps } from "../data/projects";
import type { Level, Step } from "../types";
import { calculateStepProgress } from "./progress";

const countAssemblySteps = (steps: Step[]) =>
  steps.filter((step) => !step.isPreview && !step.isPreparation).length;

describe("seleção de etapas", () => {
  it.each([
    [1, 13],
    [2, 15],
    [3, 17],
  ] as const)(
    "nível %i do Disco de Newton possui %i etapas de montagem",
    (level, expectedTotal) => {
      expect(countAssemblySteps(getSteps("color", level as Level))).toBe(
        expectedTotal,
      );
    },
  );

  it.each([
    [1, 4],
    [2, 5],
    [3, 6],
  ] as const)(
    "nível %i da Escavadeira possui %i etapas demonstrativas",
    (level, expectedTotal) => {
      expect(countAssemblySteps(getSteps("excavator", level as Level))).toBe(
        expectedTotal,
      );
    },
  );
});

describe("cálculo do progresso", () => {
  it("mantém prévia e preparação em zero por cento", () => {
    const steps = getSteps("color", 2);

    expect(calculateStepProgress(steps, 0)).toMatchObject({
      isPreview: true,
      percent: 0,
      progressText: "CONHEÇA A MONTAGEM",
    });
    expect(calculateStepProgress(steps, 1)).toMatchObject({
      isPreparation: true,
      percent: 0,
      progressText: "SEPARE AS PEÇAS",
    });
  });

  it("calcula o primeiro passo de montagem após as etapas introdutórias", () => {
    const progress = calculateStepProgress(getSteps("color", 2), 2);

    expect(progress).toMatchObject({
      currentAssemblyStep: 1,
      assemblyTotal: 15,
      percent: 7,
      isLastStep: false,
      progressText: "PASSO 1 DE 15",
    });
  });

  it("encerra o último passo em cem por cento", () => {
    const steps = getSteps("color", 3);
    const progress = calculateStepProgress(steps, steps.length - 1);

    expect(progress).toMatchObject({
      currentAssemblyStep: 17,
      assemblyTotal: 17,
      percent: 100,
      isLastStep: true,
      progressText: "PASSO 17 DE 17",
    });
  });
});
