import { describe, expect, it } from "vitest";
import { groupPreparationParts } from "../domain/preparation";
import { calculateStepProgress, countAssemblySteps } from "../domain/progress";
import { COLOR_CONCISE_ASSEMBLY_STEPS } from "./colorConciseSteps";
import { COLOR_INTERMEDIATE_ASSEMBLY_STEPS as steps } from "./colorIntermediateSteps";
import { COLOR_MODE_1_ASSEMBLY_STEPS, COLOR_UPDATED_ASSEMBLY_STEPS } from "./colorUpdatedSteps";
import { COLOR_PREPARATION_PARTS } from "./preparationParts";
import { getModeOptions, getSteps } from "./projects";

describe("sequência intermediária do Modo 2", () => {
  it("oferece 29 passos entre os modos de maior e menor suporte", () => {
    expect(steps).toHaveLength(29);
    expect(getModeOptions("color").map((mode) => mode.stepCount)).toEqual([55, 29, 16]);
    expect(getSteps("color", 1).slice(2)).toEqual(COLOR_MODE_1_ASSEMBLY_STEPS);
    expect(getSteps("color", 3).slice(1)).toEqual(COLOR_CONCISE_ASSEMBLY_STEPS);
  });

  it("mantém prévia atualizada e checklist com os quatro grupos, sem contar a preparação como passo", () => {
    const mode2 = getSteps("color", 2);
    expect(mode2).toHaveLength(31);
    expect(mode2[0].isPreview).toBe(true);
    expect(mode2[0].image).toBe(steps.at(-1)!.image);
    expect(mode2[1].isPreparation).toBe(true);
    expect(mode2[1].preparationParts).toBe(COLOR_PREPARATION_PARTS);
    expect(groupPreparationParts(mode2[1].preparationParts!)).toHaveLength(4);
    expect(mode2.slice(2)).toEqual(steps);
    expect(countAssemblySteps(mode2)).toBe(29);
  });

  it("mantém a ordem completa dos encaixes e poucas conferências pontuais", () => {
    expect(steps.map((step) => step.sourceFile)).toEqual([
      "1.png", "3.png", "5.png", "7.png", "9.png", "11.png", "13.png", "16.png", "18.png",
      "20-1.png", "22.png", "24.png", "26.png", "28.png", "30.png", "32.png", "33.png",
      "35.png", "37.png", "39.png", "41.png", "43.png", "45.png", "45_1.png", "47.png",
      "48.png", "49.png", "50.png", "51.png",
    ]);
    const indexes = steps.map((step) => COLOR_UPDATED_ASSEMBLY_STEPS.findIndex((source) => source.sourceFile === step.sourceFile));
    indexes.forEach((index, position) => expect(index).toBeGreaterThan(position ? indexes[position - 1] : -1));
  });

  it("reutiliza imagens, guias, medidas e peças individuais, sem quadros da versão antiga", () => {
    for (const step of steps) {
      const source = COLOR_UPDATED_ASSEMBLY_STEPS.find((source) => source.sourceFile === step.sourceFile)!;
      expect(step.image).toBe(source.image);
      expect(step.image).toContain("/passos-atualizados/");
      expect(step.imageGuide).toBe(source.imageGuide);
      expect(step.partsImage).toBeUndefined();
      expect(step.sizeImage).toBeUndefined();
      expect(step.parts).toEqual([]);
      expect(step.title).toBe(step.title.toLocaleUpperCase("pt-BR"));
    }
    expect(steps[0].imageGuide?.holeMarkers).toHaveLength(9);
  });

  it("solicita as mesmas 31 peças, sem repetir unidades e com no máximo duas peças novas por passo", () => {
    const requested = new Map<string, number>();
    for (const step of steps) {
      const parts = step.requiredParts!;
      expect(new Set(parts.map((part) => part.id)).size).toBe(parts.length);
      expect(parts.reduce((total, part) => total + part.quantity, 0)).toBeLessThanOrEqual(2);
      for (const part of parts) {
        const catalog = COLOR_PREPARATION_PARTS.find((item) => item.id === part.id)!;
        expect(part.image).toBe(catalog.image);
        expect(part.sizeLabel).toBe(catalog.sizeLabel);
        requested.set(part.id, (requested.get(part.id) ?? 0) + part.quantity);
      }
    }
    expect(requested.size).toBe(COLOR_PREPARATION_PARTS.length);
    for (const part of COLOR_PREPARATION_PARTS) expect(requested.get(part.id)).toBe(part.quantity);
    expect([...requested.values()].reduce((total, quantity) => total + quantity, 0)).toBe(31);
  });

  it("separa os conectores repetidos e divide eixos vermelhos e vigas azuis em pares", () => {
    const quantities = (id: string) => steps.flatMap((step) => step.requiredParts!.filter((part) => part.id === id).map((part) => part.quantity));
    expect(quantities("blue-pin")).toEqual([1, 1, 1]);
    expect(quantities("black-pin")).toEqual([1, 1, 1, 1]);
    expect(quantities("gray-spacer")).toEqual([1, 1]);
    expect(quantities("red-pin")).toEqual([2, 2]);
    expect(quantities("blue-arm")).toEqual([2, 2]);
  });

  it("mantém a preparação do eixo e da engrenagem antes de encaixá-los na estrutura", () => {
    expect(steps[10].sourceFile).toBe("22.png");
    expect(steps[10].requiredParts?.map(({ id, quantity }) => ({ id, quantity }))).toEqual([
      { id: "axle-4", quantity: 1 }, { id: "large-gear", quantity: 1 },
    ]);
    expect(steps[11].sourceFile).toBe("24.png");
    expect(steps[11].requiredParts).toEqual([]);
    expect(steps[11].text).toContain("CONJUNTO QUE ACABOU DE PREPARAR");
  });

  it("preserva os giros animados nos passos 10 e 20 sem perder a imagem real dos encaixes", () => {
    expect(steps.some((step) => step.orientationDemo)).toBe(false);
    expect(steps.flatMap((step, index) => step.orientationChanged ? [index + 1] : [])).toEqual([10, 20]);
    expect(steps.flatMap((step, index) => step.orientationTransition ? [index + 1] : [])).toEqual([10, 20]);
    expect(steps[9].orientationTransition?.rotation).toBe("spin");
    expect(steps[19].orientationTransition?.rotation).toBe("flip");
    for (const step of steps.filter((step) => step.orientationTransition)) {
      const original = COLOR_UPDATED_ASSEMBLY_STEPS.find((item) => item.orientationDemo?.rotation === step.orientationTransition!.rotation)!;
      expect(step.orientationTransition).toBe(original.orientationDemo);
    }
    expect(steps[9].image).toContain("passo-20-1.png");
    expect(steps[9].text).toContain("EIXO PARA CIMA");
    expect(steps[19].image).toContain("passo-39.png");
    expect(steps[19].requiredParts).toEqual([expect.objectContaining({ id: "red-pin", quantity: 2 })]);
    expect(steps[19].text).toContain("OUTRO LADO");
  });

  it("não pede novas peças nas conferências e mantém o encerramento no último passo", () => {
    for (const sourceFile of ["45_1.png", "49.png", "51.png"]) {
      expect(steps.find((step) => step.sourceFile === sourceFile)!.requiredParts).toEqual([]);
    }
    const mode2 = getSteps("color", 2);
    expect(calculateStepProgress(mode2, mode2.length - 1)).toMatchObject({
      currentAssemblyStep: 29, assemblyTotal: 29, percent: 100, isLastStep: true,
    });
  });
});
