import { describe, expect, it } from "vitest";
import { getSteps } from "../data/projects";
import { calculateStepProgress, countAssemblySteps } from "../domain/progress";
import type { Step } from "./types";
import { getStepTimelineItems, getTimelineScrollLeft, TIMELINE_VISIBLE_ITEMS } from "./stepTimeline";

describe("sequência de miniaturas", () => {
  it("numera somente a montagem, preservando o índice original e os dados da etapa", () => {
    const steps: Step[] = [
      { title: "PRÉVIA", text: "", parts: [], isPreview: true },
      { title: "PEÇAS", text: "", parts: [], isPreparation: true },
      { title: "ENCAIXE", text: "", parts: [], image: "/encaixe.png" },
      { title: "CONFIRA", text: "", parts: [] },
    ];
    const items = getStepTimelineItems(steps);
    expect(items.map(({ stepIndex, number }) => ({ stepIndex, number }))).toEqual([
      { stepIndex: 2, number: 1 }, { stepIndex: 3, number: 2 },
    ]);
    expect(items[0].step).toBe(steps[2]);
    expect(getStepTimelineItems([])).toEqual([]);
  });

  it.each([
    ["color", 1, 55], ["color", 2, 29], ["color", 3, 16],
    ["excavator", 1, 6], ["excavator", 2, 5], ["excavator", 3, 4],
  ] as const)("mantém a sequência de %s no Modo %i com %i miniaturas", (project, mode, total) => {
    const steps = getSteps(project, mode);
    const items = getStepTimelineItems(steps);
    expect(items).toHaveLength(total);
    expect(items).toHaveLength(countAssemblySteps(steps));
    for (const item of items) {
      expect(calculateStepProgress(steps, item.stepIndex).currentAssemblyStep).toBe(item.number);
    }
  });

  it("inclui as duas indicações de giro na sequência de 55 passos, incluindo a virada intermediária 39", () => {
    const rotations = getStepTimelineItems(getSteps("color", 1)).filter(({ step }) => step.orientationDemo);
    expect(rotations).toHaveLength(2);
    expect(rotations.find(({ step }) => step.orientationDemo?.rotation === "flip")?.number).toBe(39);
  });
});

describe("posição da faixa rolável", () => {
  it.each([
    [100, 400, 1000, 180, 80, 20],
    [100, 400, 1000, 600, 80, 440],
    [400, 400, 1000, 40, 80, 0],
    [400, 400, 1020, 950, 60, 620],
    [0, 400, 300, 20, 80, 0],
    [50, 0, 1000, 600, 80, 50],
    [50, 400, 1000, 600, 0, 50],
    [-10, 400, 1000, 20, 80, 0],
  ])("centraliza a miniatura sem exceder os limites: %j", (scrollLeft, viewportWidth, contentWidth, itemLeft, itemWidth, expected) => {
    expect(getTimelineScrollLeft({ scrollLeft, viewportWidth, contentWidth, itemLeft, itemWidth, stepNumber: 6 })).toBe(expected);
  });

  it.each([1, 2, 3, 4, 5])("mantém o passo %i no início da faixa", (stepNumber) => {
    expect(getTimelineScrollLeft({
      scrollLeft: 400, viewportWidth: 700, contentWidth: 5500,
      itemLeft: (stepNumber - 1) * 100, itemWidth: 90, stepNumber,
    })).toBe(0);
  });

  it.each([6, 27, 55])("centraliza o passo %i em uma janela de sete, inclusive no final", (stepNumber) => {
    const itemWidth = 100;
    const gap = 8;
    const viewportWidth = TIMELINE_VISIBLE_ITEMS * itemWidth + (TIMELINE_VISIBLE_ITEMS - 1) * gap + 10;
    const itemLeft = 5 + (stepNumber - 1) * (itemWidth + gap);
    const trailingSpace = (viewportWidth - 10 - itemWidth) / 2 - gap;
    const contentWidth = 55 * itemWidth + 55 * gap + trailingSpace + 10;
    const left = getTimelineScrollLeft({ scrollLeft: 0, viewportWidth, contentWidth, itemLeft, itemWidth, stepNumber });
    expect(itemLeft + itemWidth / 2 - left).toBeCloseTo(viewportWidth / 2);
  });
});
