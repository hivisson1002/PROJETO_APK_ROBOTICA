import { describe, expect, it } from "vitest";
import type { IllustratedPart, Step } from "../presentation/types";
import { getSteps } from "./catalogo";
import { groupAssemblySteps } from "./groupAssemblySteps";

const part: IllustratedPart = { id: "pin", name: "PINO", quantity: 1, image: { src: "/pino.png", width: 100, height: 100 } };
const source: Step[] = [
  { sourceFile: "1.png", title: "INÍCIO", text: "", parts: [], image: "/1.png", requiredParts: [part] },
  { sourceFile: "2.png", title: "FINAL", text: "CONFIRA", parts: [], image: "/2.png", requiredParts: [{ ...part, quantity: 2 }], orientationChanged: true },
];

describe("agrupamento compartilhado das etapas", () => {
  it("preserva o reforço de um encaixe agrupado com conferência, mesmo sem pedir novas peças", () => {
    const mixed = [
      { ...source[0], requiredParts: [], title: "ENCAIXE O CONJUNTO" },
      { ...source[1], requiredParts: [], isCheck: true },
    ];
    const [step] = groupAssemblySteps(mixed, [{ throughSource: "2.png" }]);
    expect(step.isCheck).toBe(false);
    expect(step.requiredParts).toEqual([]);
    expect(mixed[1].isCheck).toBe(true);
  });

  it("marca como conferência somente um grupo composto exclusivamente por conferências", () => {
    const checks = source.map((step) => ({ ...step, requiredParts: [], isCheck: true }));
    const [step] = groupAssemblySteps(checks, [{ throughSource: "2.png" }]);
    expect(step.isCheck).toBe(true);
  });

  it("só inclui dados para animação quando o modo solicita, sem afetar a versão estática", () => {
    const detailed = getSteps("color", 1).filter((step) => !step.isPreview && !step.isPreparation);
    const groups = [{ throughSource: "18.png" }, { throughSource: "20-1.png" }, { throughSource: "51.png" }];
    const staticSteps = groupAssemblySteps(detailed, groups);
    const animatedSteps = groupAssemblySteps(detailed, groups, { includeOrientationTransitions: true });
    expect(staticSteps.every((step) => !step.orientationTransition)).toBe(true);
    expect(animatedSteps[0].orientationTransition).toBeUndefined();
    expect(animatedSteps[1].orientationTransition?.rotation).toBe("spin");
    expect(animatedSteps[2].orientationTransition?.rotation).toBe("flip");
    expect(animatedSteps.map((step) => step.image)).toEqual(staticSteps.map((step) => step.image));
    expect(animatedSteps.map((step) => step.requiredParts)).toEqual(staticSteps.map((step) => step.requiredParts));
  });

  it("soma quantidades e usa a vista final sem modificar as peças ou a sequência de origem", () => {
    const [step] = groupAssemblySteps(source, [{ throughSource: "2.png", title: "AGRUPADO" }]);
    expect(step.image).toBe("/2.png");
    expect(step.title).toBe("AGRUPADO");
    expect(step.text).toBe("CONFIRA");
    expect(step.requiredParts).toEqual([{ ...part, quantity: 3 }]);
    expect(step.requiredParts![0].image).toBe(part.image);
    expect(part.quantity).toBe(1);
    expect(source[1].requiredParts![0].quantity).toBe(2);
    expect(step.orientationChanged).toBe(true);
  });

  it("não conta novamente as peças dos grupos anteriores", () => {
    const steps = groupAssemblySteps(source, [{ throughSource: "1.png" }, { throughSource: "2.png" }]);
    expect(steps.map((step) => step.requiredParts![0].quantity)).toEqual([1, 2]);
    expect(steps.map((step) => step.orientationChanged)).toEqual([false, true]);
  });

  it("recusa referências ausentes ou fora da ordem original", () => {
    expect(() => groupAssemblySteps(source, [{ throughSource: "3.png" }])).toThrow("Referência de grupo");
    expect(() => groupAssemblySteps(source, [{ throughSource: "1.png" }, { throughSource: "1.png" }])).toThrow("Referência de grupo");
  });

  it("não permite terminar antes de cobrir toda a montagem", () => {
    expect(() => groupAssemblySteps(source, [{ throughSource: "1.png" }])).toThrow("montagem completa");
    expect(groupAssemblySteps([], [])).toEqual([]);
  });
});
