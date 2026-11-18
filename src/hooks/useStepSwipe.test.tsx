import type { PointerEvent, MouseEvent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useStepSwipe } from "./useStepSwipe";

class Target {
  constructor(private selector: string) {}
  closest(selectors: string) { return selectors.split(",").some((s) => s.trim() === this.selector) ? this : null; }
}
beforeEach(() => vi.stubGlobal("Element", Target));
afterEach(() => vi.unstubAllGlobals());

function setup(enabled = true) {
  const onNext = vi.fn(), onPrevious = vi.fn();
  let handlers!: ReturnType<typeof useStepSwipe>;
  function Harness() {
    handlers = useStepSwipe({ enabled, stageKey: "1:1:0", canGoNext: true, canGoPrevious: true, onNext, onPrevious });
    return null;
  }
  renderToStaticMarkup(<Harness />);
  return { ...handlers, onNext, onPrevious };
}

function pointer(target: Target, x: number, time: number, pointerId = 1) {
  return { target, clientX: x, clientY: 100, pointerId, pointerType: "touch", button: 0, timeStamp: time } as unknown as PointerEvent<HTMLDivElement>;
}

function click() {
  return { preventDefault: vi.fn(), stopPropagation: vi.fn() } as unknown as MouseEvent<HTMLDivElement>;
}

describe("gestos na área das peças", () => {
  it.each(["img", "label"])("permite deslizar sobre %s e cancela somente o clique gerado pelo arraste", (selector) => {
    const swipe = setup();
    const target = new Target(selector);
    swipe.onPointerDownCapture(pointer(target, 200, 0));
    swipe.onPointerUpCapture(pointer(target, 80, 300));
    expect(swipe.onNext).toHaveBeenCalledOnce();
    const event = click();
    swipe.onClickCapture(event);
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(event.stopPropagation).toHaveBeenCalledOnce();
    swipe.onPointerDownCapture(pointer(target, 100, 500));
    swipe.onPointerUpCapture(pointer(target, 100, 600));
    const tap = click();
    swipe.onClickCapture(tap);
    expect(tap.preventDefault).not.toHaveBeenCalled();
  });

  it.each(["input", "button", '[data-zoomed="true"]'])("preserva o controle ou a imagem ampliada: %s", (selector) => {
    const swipe = setup();
    const target = new Target(selector);
    swipe.onPointerDownCapture(pointer(target, 200, 0));
    swipe.onPointerUpCapture(pointer(target, 80, 300));
    expect(swipe.onNext).not.toHaveBeenCalled();
    const event = click();
    swipe.onClickCapture(event);
    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  it("não navega com dois dedos nem bloqueia toques quando os gestos estão desativados", () => {
    const target = new Target("img");
    const swipe = setup();
    swipe.onPointerDownCapture(pointer(target, 200, 0));
    swipe.onPointerDownCapture(pointer(target, 300, 20, 2));
    swipe.onPointerUpCapture(pointer(target, 80, 300));
    swipe.onPointerUpCapture(pointer(target, 400, 320, 2));
    expect(swipe.onNext).not.toHaveBeenCalled();
    const event = click();
    swipe.onClickCapture(event);
    expect(event.preventDefault).toHaveBeenCalledOnce();
    const disabled = setup(false);
    disabled.onPointerDownCapture(pointer(target, 200, 0));
    disabled.onPointerUpCapture(pointer(target, 80, 300));
    const tap = click();
    disabled.onClickCapture(tap);
    expect(disabled.onNext).not.toHaveBeenCalled();
    expect(tap.preventDefault).not.toHaveBeenCalled();
  });
});
