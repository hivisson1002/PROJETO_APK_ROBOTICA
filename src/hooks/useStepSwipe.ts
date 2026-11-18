import { useEffect, useMemo, type MouseEvent, type PointerEvent } from "react";
import { createStepSwipe, type StepSwipePoint } from "../presentation/stepSwipe";

type StepSwipeOptions = {
  enabled: boolean;
  stageKey: string;
  canGoNext: boolean;
  canGoPrevious: boolean;
  onNext: () => void;
  onPrevious: () => void;
};

const ignoredTargets = 'button, input, select, textarea, a, [role="button"], [data-swipe-ignore], [data-zoomed="true"]';
const point = (event: PointerEvent<HTMLDivElement>): StepSwipePoint => ({
  pointerId: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp,
});

export function useStepSwipe({ enabled, stageKey, canGoNext, canGoPrevious, onNext, onPrevious }: StepSwipeOptions) {
  const swipe = useMemo(createStepSwipe, []);
  useEffect(() => {
    swipe.reset();
    return swipe.reset;
  }, [enabled, stageKey, swipe]);

  // Captura observa os dois dedos antes do zoom, sem roubar sua captura de ponteiro.
  return {
    onClickCapture(event: MouseEvent<HTMLDivElement>) {
      if (!enabled || !swipe.consumeClick()) return;
      // Deslizar sobre uma peça ou seu rótulo não deve marcar o checklist.
      event.preventDefault();
      event.stopPropagation();
    },
    onPointerDownCapture(event: PointerEvent<HTMLDivElement>) {
      if (!enabled) return;
      const touch = event.pointerType === "touch" || event.pointerType === "pen";
      const ignored = event.target instanceof Element && Boolean(event.target.closest(ignoredTargets));
      swipe.begin(point(event), touch && event.button === 0 && !ignored);
    },
    onPointerMoveCapture(event: PointerEvent<HTMLDivElement>) {
      if (enabled) swipe.move(point(event));
    },
    onPointerUpCapture(event: PointerEvent<HTMLDivElement>) {
      if (!enabled) return;
      const direction = swipe.end(point(event));
      if (direction === "next" && canGoNext) onNext();
      else if (direction === "previous" && canGoPrevious) onPrevious();
    },
    onPointerCancelCapture(event: PointerEvent<HTMLDivElement>) {
      swipe.cancel(event.pointerId);
    },
  };
}
