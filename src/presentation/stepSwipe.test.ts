import { describe, expect, it } from "vitest";
import { createStepSwipe, type StepSwipePoint } from "./stepSwipe";

const point = (x: number, y = 100, time = 0, pointerId = 1): StepSwipePoint => ({ x, y, time, pointerId });

describe("gestos de navegação entre passos", () => {
  it("suprime o clique posterior ao deslize sem bloquear o próximo toque normal", () => {
    const swipe = createStepSwipe();
    swipe.begin(point(200), true);
    expect(swipe.end(point(80, 100, 400))).toBe("next");
    expect(swipe.consumeClick()).toBe(true);
    expect(swipe.consumeClick()).toBe(false);
    swipe.begin(point(200, 100, 500), true);
    expect(swipe.end(point(203, 102, 600))).toBeUndefined();
    expect(swipe.consumeClick()).toBe(false);
  });

  it.each([[180, 100], [190, 200]])("não marca uma peça ao terminar um arraste curto ou vertical: %j", (x, y) => {
    const swipe = createStepSwipe();
    swipe.begin(point(200), true);
    expect(swipe.end(point(x, y, 400))).toBeUndefined();
    expect(swipe.consumeClick()).toBe(true);
  });

  it("preserva o clique dos controles e limpa a supressão ao reiniciar", () => {
    const swipe = createStepSwipe();
    swipe.begin(point(200), false);
    swipe.end(point(200, 100, 100));
    expect(swipe.consumeClick()).toBe(false);
    swipe.begin(point(200), true);
    swipe.end(point(80, 100, 400));
    swipe.reset();
    expect(swipe.consumeClick()).toBe(false);
  });

  it("uma pinça sobre as peças não navega nem marca o checklist", () => {
    const swipe = createStepSwipe();
    swipe.begin(point(200), true);
    swipe.begin(point(300, 100, 20, 2), true);
    swipe.end(point(100, 100, 200));
    swipe.end(point(400, 100, 300, 2));
    expect(swipe.consumeClick()).toBe(true);
  });

  it.each([
    [200, 80, "next"], [80, 200, "previous"], [200, 136, "next"],
  ] as const)("reconhece o arraste horizontal de %i a %i como %s", (start, end, expected) => {
    const swipe = createStepSwipe();
    swipe.begin(point(start), true);
    expect(swipe.end(point(end, 110, 400))).toBe(expected);
    expect(swipe.end(point(end, 110, 400))).toBeUndefined();
  });

  it.each([
    [200, 100, 300], [150, 100, 300], [80, 220, 300], [200, 300, 300],
    [80, 100, 1201], [80, 100, -1], [NaN, 100, 300], [80, Infinity, 300],
  ])("ignora toque, arraste curto, diagonal, rolagem ou dados inválidos: %j", (x, y, time) => {
    const swipe = createStepSwipe();
    swipe.begin(point(200), true);
    expect(swipe.end(point(x, y, time))).toBeUndefined();
  });

  it("não interpreta rolagem vertical como swipe mesmo se o dedo voltar à altura inicial", () => {
    const swipe = createStepSwipe();
    swipe.begin(point(200), true);
    swipe.move(point(190, 250, 100));
    expect(swipe.end(point(80, 100, 300))).toBeUndefined();
  });

  it("ignora gestos iniciados sobre controles, checkboxes ou imagem ampliada", () => {
    const swipe = createStepSwipe();
    swipe.begin(point(200), false);
    expect(swipe.end(point(50, 100, 200))).toBeUndefined();
    swipe.begin(point(200, 100, 400), true);
    expect(swipe.end(point(50, 100, 600))).toBe("next");
  });

  it.each([1, 2])("uma pinça nunca muda o passo, mesmo soltando o dedo %i primeiro", (firstReleased) => {
    const swipe = createStepSwipe();
    swipe.begin(point(300), true);
    swipe.begin(point(400, 100, 20, 2), true);
    expect(swipe.end(point(100, 100, 300, firstReleased))).toBeUndefined();
    const remaining = firstReleased === 1 ? 2 : 1;
    swipe.move(point(50, 100, 350, remaining));
    expect(swipe.end(point(0, 100, 400, remaining))).toBeUndefined();
    swipe.begin(point(300, 100, 500), true);
    expect(swipe.end(point(100, 100, 700))).toBe("next");
  });

  it("bloqueia a sessão inteira se um segundo dedo começar sobre um controle", () => {
    const swipe = createStepSwipe();
    swipe.begin(point(300), true);
    swipe.begin(point(400, 100, 10, 2), false);
    expect(swipe.end(point(100, 100, 200, 2))).toBeUndefined();
    expect(swipe.end(point(100, 100, 300))).toBeUndefined();
  });

  it("cancela um gesto que o navegador interrompeu", () => {
    const swipe = createStepSwipe();
    swipe.begin(point(300), true);
    swipe.cancel(1);
    expect(swipe.end(point(0, 100, 300))).toBeUndefined();
  });

  it("não transforma o dedo restante de uma pinça cancelada em navegação", () => {
    const swipe = createStepSwipe();
    swipe.begin(point(300), true);
    swipe.begin(point(400, 100, 10, 2), true);
    swipe.cancel(2);
    expect(swipe.end(point(0, 100, 300))).toBeUndefined();
  });

  it("descarta o toque pendente ao trocar o modo, o passo ou desativar o guia", () => {
    const swipe = createStepSwipe();
    swipe.begin(point(300), true);
    swipe.reset();
    expect(swipe.end(point(0, 100, 300))).toBeUndefined();
    swipe.begin(point(100, 100, 400), true);
    expect(swipe.end(point(300, 100, 600))).toBe("previous");
  });
});
