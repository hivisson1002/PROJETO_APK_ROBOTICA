import type { AxleLength, AxleSizeReference, IllustratedPart } from "./types";

export const AXLE_COMPARISON_FULL_WIDTH = 640;

export function getAxleReferenceWidth(length: AxleLength): number {
  return AXLE_COMPARISON_FULL_WIDTH * length / 8;
}

// Comprimento nominal: cada unidade LEGO corresponde a aproximadamente 8 mm.
export function getAxleLengthMillimeters(length: AxleLength): number {
  return length * 8;
}

export interface AxleComparisonRow {
  reference: AxleSizeReference;
  part: IllustratedPart;
  unitIndex: number;
}

// Usa a escala compartilhada, mas exibe somente as peças solicitadas.
export function getAxleComparisonRows(parts: readonly IllustratedPart[]): AxleComparisonRow[] {
  const references = parts.find((part) => part.axleSizeComparison)?.axleSizeComparison?.references ?? [];
  return references.flatMap((reference) => {
    const part = parts.find((item) => item.axleSizeComparison?.length === reference.length);
    return part ? Array.from({ length: part.quantity }, (_, unitIndex) => ({ reference, part, unitIndex })) : [];
  });
}
