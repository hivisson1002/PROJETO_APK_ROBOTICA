import type { DiagramImage } from "../../../presentation/types";

type HoleMarker = NonNullable<DiagramImage["holeMarkers"]>[number];
type Guide = Omit<DiagramImage, "src">;

// Coordenadas das imagens preparadas de 1200 × 1000. Furos ocupados não recebem números.
function line(first: number, last: number, start: readonly [number, number], end: readonly [number, number]): HoleMarker[] {
  return Array.from({ length: last - first + 1 }, (_, index) => ({
    number: first + index,
    x: Math.round(start[0] + (end[0] - start[0]) * index / (last - first || 1)),
    y: Math.round(start[1] + (end[1] - start[1]) * index / (last - first || 1)),
  }));
}

const markersBySource: Readonly<Record<string, readonly HoleMarker[]>> = {
  "1": line(1, 9, [114, 172], [1086, 694]),
  "2": line(1, 9, [303, 536], [898, 853]),
  "3": line(2, 9, [236, 316], [1086, 773]),
  "4": line(2, 9, [342, 546], [940, 842]),
  "5": line(3, 9, [361, 433], [1074, 791]),
  "6": line(3, 9, [426, 318], [947, 572]),
  "7": line(4, 9, [477, 489], [1080, 793]),
  "8": line(4, 9, [544, 750], [825, 887]),
  "10": line(1, 3, [392, 55], [496, 107]),
  "12": [{ number: 3, x: 495, y: 350 }],
  "15": [{ number: 4, x: 530, y: 294 }, { number: 6, x: 668, y: 365 },
    { number: 7, x: 738, y: 399 }, { number: 8, x: 808, y: 433 }, { number: 9, x: 878, y: 469 }],
  "17": [{ number: 4, x: 528, y: 294 }, { number: 6, x: 666, y: 365 },
    { number: 8, x: 806, y: 433 }, { number: 9, x: 876, y: 469 }],
  "25": line(1, 3, [807, 104], [946, 174]),
  "27": [{ number: 2, x: 880, y: 614 }],
  "29": line(1, 7, [494, 56], [812, 216]),
};

export const guias: Readonly<Record<string, Guide>> = Object.fromEntries(
  Object.entries(markersBySource).map(([source, holeMarkers]) => [
    `${source}.png`, { width: 1200, height: 1000, holeMarkers },
  ]),
);
