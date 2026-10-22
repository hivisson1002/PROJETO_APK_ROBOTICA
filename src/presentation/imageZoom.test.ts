import { describe, expect, it } from "vitest";
import { constrainImageZoom, INITIAL_IMAGE_ZOOM, panImageZoom, pinchImageZoom } from "./imageZoom";

const size = { width: 600, height: 400 };

describe("ampliação local da montagem", () => {
  it("limita a ampliação entre o tamanho original e três vezes", () => {
    expect(constrainImageZoom({ scale: .5, x: 30, y: -10 }, size)).toEqual(INITIAL_IMAGE_ZOOM);
    expect(constrainImageZoom({ scale: 8, x: 0, y: 0 }, size).scale).toBe(3);
  });

  it("amplia e reduz com os dois dedos, mantendo o centro", () => {
    const near = [{ x: -50, y: 0 }, { x: 50, y: 0 }] as const;
    const far = [{ x: -100, y: 0 }, { x: 100, y: 0 }] as const;
    const enlarged = pinchImageZoom(INITIAL_IMAGE_ZOOM, near, far, size);
    expect(enlarged).toEqual({ scale: 2, x: 0, y: 0 });
    expect(pinchImageZoom(enlarged, far, near, size)).toEqual(INITIAL_IMAGE_ZOOM);
  });

  it("mantém o detalhe sob os dedos quando a pinça acontece fora do centro", () => {
    expect(pinchImageZoom(INITIAL_IMAGE_ZOOM,
      [{ x: 50, y: 20 }, { x: 150, y: 20 }],
      [{ x: 0, y: 20 }, { x: 200, y: 20 }], size,
    )).toEqual({ scale: 2, x: -100, y: -20 });
  });

  it("permite arrastar com dois dedos sem alterar a ampliação", () => {
    expect(pinchImageZoom({ scale: 2, x: 0, y: 0 },
      [{ x: -50, y: 0 }, { x: 50, y: 0 }],
      [{ x: -20, y: 40 }, { x: 80, y: 40 }], size,
    )).toEqual({ scale: 2, x: 30, y: 40 });
  });

  it("não deixa o arraste levar a montagem inteiramente para fora da área", () => {
    expect(panImageZoom({ scale: 2, x: 0, y: 0 }, { x: 900, y: -900 }, size))
      .toEqual({ scale: 2, x: 300, y: -200 });
    expect(panImageZoom(INITIAL_IMAGE_ZOOM, { x: 30, y: 50 }, size)).toEqual(INITIAL_IMAGE_ZOOM);
  });

  it("usa a escala limitada para calcular o ponto de apoio", () => {
    expect(pinchImageZoom({ scale: 2, x: -100, y: -20 },
      [{ x: 50, y: 20 }, { x: 150, y: 20 }],
      [{ x: -100, y: 20 }, { x: 300, y: 20 }], size,
    )).toEqual({ scale: 3, x: -200, y: -40 });
  });

  it("ignora dedos sobrepostos para não produzir divisão por zero", () => {
    expect(pinchImageZoom(INITIAL_IMAGE_ZOOM,
      [{ x: 0, y: 0 }, { x: 0, y: 0 }],
      [{ x: -50, y: 0 }, { x: 50, y: 0 }], size,
    )).toEqual(INITIAL_IMAGE_ZOOM);
  });

  it("recalcula os limites ao diminuir a área disponível", () => {
    expect(constrainImageZoom({ scale: 2, x: 300, y: -200 }, { width: 200, height: 100 }))
      .toEqual({ scale: 2, x: 100, y: -50 });
  });
});
