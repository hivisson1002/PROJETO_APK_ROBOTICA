import type { AxleLength, AxleSizeReference, IllustratedPart } from "./types";

export const AXLE_COMPARISON_FULL_WIDTH = 640;

export function getAxleReferenceWidth(length: AxleLength): number {
  return AXLE_COMPARISON_FULL_WIDTH * length / 8;
}

// Medidas das peças físicas informadas durante o teste do protótipo.
export function getAxleLengthMillimeters(length: AxleLength): number {
  return length === 4 ? 31 : 63;
}

// Uma polegada CSS corresponde a 96 px, não necessariamente a uma polegada física.
export function getPhysicalDisplayScale(horizontalDpi: number, devicePixelRatio: number): number {
  if (!Number.isFinite(horizontalDpi) || horizontalDpi <= 0
    || !Number.isFinite(devicePixelRatio) || devicePixelRatio <= 0) return 1;
  return horizontalDpi / (96 * devicePixelRatio);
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
