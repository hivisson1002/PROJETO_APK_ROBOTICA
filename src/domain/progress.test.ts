import { describe, expect, it } from "vitest";
import { getSteps } from "../data/projects";
import type { Mode, Step } from "./models";
import { calculateStepProgress, countAssemblySteps } from "./progress";

describe("seleção de etapas", () => {
  it.each([
    [1, 55],
    [2, 29],
    [3, 16],
  ] as const)(
    "modo %i do Disco de Newton possui %i etapas de montagem",
    (mode, expectedTotal) => {
      expect(countAssemblySteps(getSteps("color", mode as Mode))).toBe(
        expectedTotal,
      );
    },
  );

  it.each([
    [1, 6],
    [2, 5],
    [3, 4],
  ] as const)(
    "modo %i da Escavadeira possui %i etapas demonstrativas",
    (mode, expectedTotal) => {
      expect(countAssemblySteps(getSteps("excavator", mode as Mode))).toBe(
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
      assemblyTotal: 29,
      percent: 3,
      isLastStep: false,
      progressText: "PASSO 1 DE 29",
    });
  });

  it("encerra o último passo em cem por cento", () => {
    const steps = getSteps("color", 1);
    const progress = calculateStepProgress(steps, steps.length - 1);

    expect(progress).toMatchObject({
      currentAssemblyStep: 55,
      assemblyTotal: 55,
      percent: 100,
      isLastStep: true,
      progressText: "PASSO 55 DE 55",
    });
  });
});

describe("progresso da virada intermediária", () => {
  it("conta a indicação do giro como passo 39 antes do encaixe dos primeiros eixos vermelhos", () => {
    const steps = getSteps("color", 1);
    const index = steps.findIndex((step) => step.orientationDemo?.rotation === "flip");
    expect(calculateStepProgress(steps, index)).toMatchObject({
      currentAssemblyStep: 39, assemblyTotal: 55, progressText: "PASSO 39 DE 55", isLastStep: false,
    });
    expect(calculateStepProgress(steps, index + 1).currentAssemblyStep).toBe(40);
  });
});

describe("contagem de passos", () => {
  it("conta uma sequência de 53 passos sem incluir prévia e preparação", () => {
    const assemblyStep: Step = { title: "Encaixe a peça", text: "Siga a imagem." };
    const steps: Step[] = [
      { ...assemblyStep, isPreview: true },
      { ...assemblyStep, isPreparation: true },
      ...Array.from({ length: 53 }, () => ({ ...assemblyStep })),
    ];

    expect(countAssemblySteps(steps)).toBe(53);
    expect(calculateStepProgress(steps, steps.length - 1)).toMatchObject({
      assemblyTotal: 53,
      percent: 100,
    });
  });
});
