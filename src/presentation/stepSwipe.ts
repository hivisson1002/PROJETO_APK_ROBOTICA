export type GuideNavigationMode = "buttons" | "gestures";
export type StepSwipePoint = { pointerId: number; x: number; y: number; time: number };
export type StepSwipeDirection = "next" | "previous";

const MIN_DISTANCE = 64;
const HORIZONTAL_RATIO = 1.6;
const MAX_DURATION = 1200;

// Reconhece a intenção do gesto sem conhecer React, peças ou regras da montagem.
export function createStepSwipe() {
  const pointers = new Set<number>();
  let start: StepSwipePoint | undefined;
  let blocked = false;
  let verticalDistance = 0;

  function reset() {
    pointers.clear();
    start = undefined;
    blocked = false;
    verticalDistance = 0;
  }

  function begin(point: StepSwipePoint, allowed: boolean) {
    if (!pointers.size) {
      start = point;
      blocked = !allowed;
      verticalDistance = 0;
    }
    pointers.add(point.pointerId);
    if (pointers.size > 1 || !allowed) blocked = true;
  }

  function move(point: StepSwipePoint) {
    if (start?.pointerId === point.pointerId) {
      verticalDistance = Math.max(verticalDistance, Math.abs(point.y - start.y));
    }
  }

  function end(point: StepSwipePoint): StepSwipeDirection | undefined {
    if (!pointers.has(point.pointerId)) return;
    move(point);
    pointers.delete(point.pointerId);
    let direction: StepSwipeDirection | undefined;
    if (!blocked && !pointers.size && start?.pointerId === point.pointerId) {
      const distance = point.x - start.x;
      const duration = point.time - start.time;
      if (Number.isFinite(distance) && Number.isFinite(verticalDistance) && Number.isFinite(duration)
        && duration >= 0 && duration <= MAX_DURATION && Math.abs(distance) >= MIN_DISTANCE
        && Math.abs(distance) >= verticalDistance * HORIZONTAL_RATIO) {
        direction = distance < 0 ? "next" : "previous";
      }
    }
    if (!pointers.size) reset();
    return direction;
  }

  function cancel(pointerId: number) {
    pointers.delete(pointerId);
    blocked = true;
    if (!pointers.size) reset();
  }

  return { begin, move, end, cancel, reset };
}
