import { describe, expect, it } from "vitest";
import { calculateStepProgress } from "../domain/progress";
import { COLOR_CONCISE_ASSEMBLY_STEPS as steps } from "./colorConciseSteps";
import { COLOR_MODE_1_ASSEMBLY_STEPS, COLOR_UPDATED_ASSEMBLY_STEPS as detailed } from "./colorUpdatedSteps";
import { COLOR_PREPARATION_PARTS } from "./preparationParts";
import { getSteps } from "./projects";

describe("sequência objetiva do Modo 3", () => {
  it("agrupa o catálogo em 16 etapas, sem checklist ou microetapas adicionais", () => {
    expect(steps).toHaveLength(16);
    expect(detailed).toHaveLength(55);
    const mode3 = getSteps("color", 3);
    expect(mode3).toHaveLength(17);
    expect(mode3[0].isPreview).toBe(true);
    expect(mode3[0].image).toBe(steps.at(-1)!.image);
    expect(mode3.slice(1)).toEqual(steps);
    expect(mode3.some((step) => step.isPreparation || step.preparationParts)).toBe(false);
    expect(steps.every((step) => !step.isMicroStep)).toBe(true);
  });

  it("preserva a ordem lógica das imagens, giros e componentes finais", () => {
    expect(steps.map((step) => step.sourceFile ?? step.orientationDemo?.rotation)).toEqual([
      "7.png", "9.png", "11.png", "18.png", "20-1.png", "24.png",
      "28.png", "30.png", "33.png", "37.png", "41.png", "45_1.png", "47.png",
      "49.png", "50.png", "51.png",
    ]);
    const sourceIndexes = steps.map((step) => detailed.findIndex((source) => step.orientationDemo
      ? source.orientationDemo === step.orientationDemo : source.sourceFile === step.sourceFile));
    sourceIndexes.forEach((index, position) => {
      expect(index).toBeGreaterThan(position === 0 ? -1 : sourceIndexes[position - 1]);
    });
    expect(sourceIndexes.at(-1)).toBe(detailed.length - 1);
  });

  it("reutiliza as imagens, guias e giros, sem copiar arquivos ou modificar o Modo 1", () => {
    for (const step of steps) {
      const source = detailed.find((candidate) => step.orientationDemo
        ? candidate.orientationDemo === step.orientationDemo : candidate.sourceFile === step.sourceFile)!;
      expect(step.image).toBe(source.image);
      expect(step.imageGuide).toBe(source.imageGuide);
      expect(step.orientationDemo).toBe(source.orientationDemo);
      expect(source.isMicroStep).toBe(true);
      expect(step.partsImage).toBeUndefined();
      expect(step.sizeImage).toBeUndefined();
      expect(step.parts).toEqual([]);
    }
    expect(getSteps("color", 1).slice(2)).toEqual(COLOR_MODE_1_ASSEMBLY_STEPS);
  });

  it("mantém as 31 peças e as quantidades exatas, sem solicitá-las novamente em conferências", () => {
    const requested = new Map<string, number>();
    for (const step of steps) {
      const parts = step.requiredParts ?? [];
      expect(new Set(parts.map((part) => part.id)).size).toBe(parts.length);
      for (const part of parts) {
        expect(part.quantity).toBeGreaterThan(0);
        const original = COLOR_PREPARATION_PARTS.find((item) => item.id === part.id)!;
        expect(part.image).toBe(original.image);
        expect(part.sizeLabel).toBe(original.sizeLabel);
        requested.set(part.id, (requested.get(part.id) ?? 0) + part.quantity);
      }
    }
    expect(requested.size).toBe(COLOR_PREPARATION_PARTS.length);
    for (const part of COLOR_PREPARATION_PARTS) expect(requested.get(part.id)).toBe(part.quantity);
    expect([...requested.values()].reduce((total, quantity) => total + quantity, 0)).toBe(31);
  });

  it.each([
    ["7.png", "blue-pin", 3], ["18.png", "black-pin", 3], ["37.png", "gray-spacer", 2],
    ["41.png", "red-pin", 4], ["45_1.png", "blue-arm", 4],
  ] as const)("agrupa as repetições em %s: %s com quantidade %i", (sourceFile, id, quantity) => {
    const part = steps.find((step) => step.sourceFile === sourceFile)!.requiredParts!.find((part) => part.id === id);
    expect(part?.quantity).toBe(quantity);
  });

  it("remove os passos exclusivos de giro e indica a orientação nos encaixes seguintes", () => {
    expect(steps.some((step) => step.orientationDemo)).toBe(false);
    expect(steps.some((step) => step.orientationTransition)).toBe(false);
    expect(steps.filter((step) => step.orientationChanged).map((step) => step.sourceFile))
      .toEqual(["20-1.png", "41.png"]);
    expect(steps[4].text).toContain("VIRE O CONJUNTO COM O EIXO PARA CIMA");
    expect(steps[4].requiredParts).toEqual([expect.objectContaining({ id: "small-gear", quantity: 1 })]);
    expect(steps[10].text).toContain("VIRE O CONJUNTO PARA O OUTRO LADO");
    expect(steps[10].requiredParts).toEqual([expect.objectContaining({ id: "red-pin", quantity: 4 })]);
    expect(steps[4].image).toContain("passo-20-1.png");
    expect(steps[10].image).toContain("passo-41.png");
  });

  it("incorpora as peças do antigo passo 7 ao encaixe seguinte sem perder a preparação", () => {
    expect(steps[5].requiredParts?.map(({ id, quantity }) => ({ id, quantity }))).toEqual([
      { id: "axle-4", quantity: 1 }, { id: "large-gear", quantity: 1 },
    ]);
    expect(steps[5].sourceFile).toBe("24.png");
    expect(steps[5].text).toContain("ENCAIXE O EIXO 4 NO CENTRO DA ENGRENAGEM");
    expect(steps[5].text).toContain("DEPOIS, ENCAIXE ESSE CONJUNTO");
    expect(steps.map((step) => step.sourceFile)).not.toContain("22.png");
  });

  it("preserva a montagem da unidade, adaptador, motor e a conferência final", () => {
    expect(steps.slice(-4).map((step) => step.requiredParts?.map((part) => part.id))).toEqual([
      ["main-unit"], ["white-module"], ["motor"], [],
    ]);
    const mode3 = getSteps("color", 3);
    expect(calculateStepProgress(mode3, mode3.length - 1)).toMatchObject({
      currentAssemblyStep: 16, assemblyTotal: 16, isLastStep: true, percent: 100,
    });
  });
});
