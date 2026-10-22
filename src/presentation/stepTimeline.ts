import { isAssemblyStep } from "../domain/progress";
import type { Step } from "./types";

export const TIMELINE_VISIBLE_ITEMS = 7;
export const TIMELINE_CENTER_FROM_STEP = 6;

export function getStepTimelineItems(steps: readonly Step[]) {
  let number = 0;
  return steps.flatMap((step, stepIndex) =>
    isAssemblyStep(step) ? [{ step, stepIndex, number: ++number }] : [],
  );
}

type TimelineViewport = {
  scrollLeft: number;
  viewportWidth: number;
  contentWidth: number;
  itemLeft: number;
  itemWidth: number;
  stepNumber: number;
};

// Os primeiros passos ficam no início; a partir do sexto, o atual fica no centro.
export function getTimelineScrollLeft({
  scrollLeft, viewportWidth, contentWidth, itemLeft, itemWidth, stepNumber,
}: TimelineViewport): number {
  if (viewportWidth <= 0 || itemWidth <= 0) return scrollLeft;
  if (stepNumber < TIMELINE_CENTER_FROM_STEP) return 0;
  const maxScroll = Math.max(0, contentWidth - viewportWidth);
  return Math.max(0, Math.min(itemLeft - (viewportWidth - itemWidth) / 2, maxScroll));
}
