import { describe, expect, it } from "vitest";
import { COLOR_PREPARATION_PARTS } from "../data/preparationParts";
import { getAxleComparisonRows, getAxleLengthMillimeters, getAxleReferenceWidth } from "./axleSizeComparison";

const shortAxle = COLOR_PREPARATION_PARTS.find((part) => part.id === "axle-4")!;
const longAxle = COLOR_PREPARATION_PARTS.find((part) => part.id === "axle-8")!;

describe("comparação de comprimento dos eixos", () => {
  it.each([[4, 32], [8, 64]] as const)("converte o eixo %i para seu comprimento nominal em milímetros", (length, millimeters) => {
    expect(getAxleLengthMillimeters(length)).toBe(millimeters);
  });

  it("mostra o tamanho 8 com o dobro do comprimento do 4", () => {
    expect(getAxleReferenceWidth(8)).toBe(getAxleReferenceWidth(4) * 2);
  });

  it("mantém a ordem curto/longo, independentemente da ordem do inventário", () => {
    const rows = getAxleComparisonRows([longAxle, shortAxle]);
    expect(rows.map((row) => row.reference.length)).toEqual([4, 8]);
    expect(rows.map((row) => row.part?.id)).toEqual(["axle-4", "axle-8"]);
  });

  it.each([shortAxle, longAxle])("não acrescenta a referência à quantidade solicitada de $id", (part) => {
    const rows = getAxleComparisonRows([part]);
    expect(rows).toHaveLength(1);
    expect(rows[0].part).toBe(part);
    expect(rows[0].reference.length).toBe(part.axleSizeComparison!.length);
    expect(part.quantity).toBe(1);
  });

  it("repete apenas as unidades realmente necessárias", () => {
    const repeated = { ...shortAxle, quantity: 2 };
    const rows = getAxleComparisonRows([repeated]);
    expect(rows.map((row) => row.unitIndex)).toEqual([0, 1]);
    expect(rows.every((row) => row.part === repeated)).toBe(true);
    expect(shortAxle.quantity).toBe(1);
  });

  it("não cria um comparativo para outras peças", () => {
    expect(getAxleComparisonRows([COLOR_PREPARATION_PARTS[0]])).toEqual([]);
    expect(getAxleComparisonRows([])).toEqual([]);
  });

  it("reutiliza as imagens do catálogo, sem mudar a orientação das outras apresentações", () => {
    for (const part of [shortAxle, longAxle]) {
      const reference = part.axleSizeComparison!.references.find((item) => item.length === part.axleSizeComparison!.length)!;
      expect(reference.image).toBe(part.image);
      expect(reference.rotation).toBe(-27);
      expect(reference.viewBox[2]).toBeGreaterThan(0);
      expect(reference.viewBox[3]).toBeGreaterThan(0);
      expect(part.image.crop).toBeUndefined();
    }
  });
});
