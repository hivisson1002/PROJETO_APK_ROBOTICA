import { describe, expect, it } from "vitest";
import { COLOR_UPDATED_ASSEMBLY_STEPS as steps } from "./colorUpdatedSteps";
import { COLOR_PREPARATION_PARTS } from "./preparationParts";
import { getSteps } from "./projects";

describe("nova sequência do Modo 1", () => {
  it("inclui 53 imagens e duas demonstrações de orientação, sem criar um arquivo 14 nem incluir extras x", () => {
    expect(steps).toHaveLength(55);
    expect(steps.filter((step) => step.image)).toHaveLength(53);
    expect(steps.filter((step) => step.orientationDemo)).toHaveLength(2);
    expect(steps.some((step) => step.sourceFile === "14.png")).toBe(false);
    expect(steps.some((step) => step.sourceFile?.includes("x"))).toBe(false);
    const originalSources = steps.flatMap((step) => step.sourceFile ? [step.sourceFile] : []);
    expect(originalSources).toHaveLength(54);
    expect(new Set(originalSources).size).toBe(54);
    expect(steps[0].sourceFile).toBe("1.png");
    expect(steps.at(-1)!.sourceFile).toBe("51.png");
  });

  it("insere o giro horizontal entre os antigos passos 38 e 39, sem antecipar os eixos vermelhos", () => {
    const turnIndex = steps.findIndex((step) => step.orientationDemo?.rotation === "flip");
    expect(turnIndex).toBe(38);
    expect(steps[turnIndex - 1].sourceFile).toBe("37.png");
    expect(steps[turnIndex + 1].sourceFile).toBe("38.png");
    const turn = steps[turnIndex];
    expect(turn.requiredParts).toEqual([]);
    expect(turn.sourceFile).toBeUndefined();
    expect(turn.image).toBeUndefined();
    expect(turn.orientationDemo!.before).toContain("/passo-37.png");
    expect(turn.orientationDemo!.after).toBe(turn.orientationDemo!.before);
    expect(turn.orientationDemo!.afterCaption).toBe("OUTRO LADO DO CONJUNTO");
    expect(steps[turnIndex + 1].requiredParts).toEqual([
      expect.objectContaining({ id: "red-pin", quantity: 2 }),
    ]);
  });

  it("posiciona os auxiliares após o arquivo principal e a virada entre 18 e 20", () => {
    const sources = steps.map((step) => step.sourceFile);
    for (const [main, auxiliary] of [["20.png", "20-1.png"], ["32.png", "32-1.png"],
      ["45.png", "45_1.png"], ["48.png", "48_1.png"]]) {
      expect(sources.indexOf(auxiliary)).toBe(sources.indexOf(main) + 1);
    }
    const orientationIndex = sources.indexOf("19.mp4");
    expect(sources[orientationIndex - 1]).toBe("18.png");
    expect(sources[orientationIndex + 1]).toBe("20.png");
  });

  it("mantém a virada sem novas peças, usando vistas distintas e imagens locais", () => {
    const orientation = steps.find((step) => step.orientationDemo)!;
    expect(orientation.requiredParts).toEqual([]);
    expect(orientation.text).toContain("NÃO ACRESCENTE PEÇAS");
    expect(orientation.title).not.toContain("VÍDEO");
    const demonstration = orientation.orientationDemo!;
    expect(demonstration.before).toContain("/passo-18.png");
    expect(demonstration.after).toContain("/orientacao-depois.png");
    expect(demonstration.before).not.toBe(demonstration.after);
  });

  it("solicita exatamente o inventário atual, sem contar as peças novamente nas conferências", () => {
    const requested = new Map<string, number>();
    for (const step of steps) {
      expect(step.partsImage).toBeUndefined();
      for (const part of step.requiredParts ?? []) {
        expect(part.image.src).toContain("/pecas/");
        expect(part.quantity).toBeGreaterThan(0);
        requested.set(part.id, (requested.get(part.id) ?? 0) + part.quantity);
      }
    }
    for (const part of COLOR_PREPARATION_PARTS) expect(requested.get(part.id)).toBe(part.quantity);
    expect([...requested.values()].reduce((total, quantity) => total + quantity, 0)).toBe(31);
  });

  it("mantém guias legíveis somente dentro dos limites das imagens", () => {
    const numbered = steps.filter((step) => step.imageGuide);
    expect(numbered.length).toBeGreaterThan(10);
    expect(steps[0].imageGuide!.holeMarkers!.map((marker) => marker.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    for (const step of numbered) {
      const guide = step.imageGuide!;
      for (const marker of guide.holeMarkers ?? []) {
        expect(marker.x).toBeGreaterThan(0);
        expect(marker.y).toBeGreaterThan(0);
        expect(marker.x).toBeLessThan(guide.width);
        expect(marker.y).toBeLessThan(guide.height);
      }
    }
  });

  it("preserva prévia, checklist e os modos ainda não adaptados", () => {
    const mode1 = getSteps("color", 1);
    expect(mode1[0].isPreview).toBe(true);
    expect(mode1[1].preparationParts).toBe(COLOR_PREPARATION_PARTS);
    expect(mode1.slice(2)).toEqual(steps);
    expect(getSteps("color", 2).some((step) => step.sourceFile)).toBe(false);
    expect(getSteps("color", 3).some((step) => step.sourceFile)).toBe(false);
  });
});
