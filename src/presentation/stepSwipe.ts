export type GuideNavigationMode = "buttons" | "gestures";
export type StepSwipePoint = { pointerId: number; x: number; y: number; time: number };
export type StepSwipeDirection = "next" | "previous";

const MIN_DISTANCE = 64;
const HORIZONTAL_RATIO = 1.6;
const MAX_DURATION = 1200;
const TAP_TOLERANCE = 8;

// Reconhece a intenção do gesto sem conhecer React, peças ou regras da montagem.
export function createStepSwipe() {
  const pointers = new Set<number>();
  let start: StepSwipePoint | undefined;
  let blocked = false;
  let verticalDistance = 0;
  let suppressClick = false;
  let startedOnContent = false;

  function clearSession() {
    pointers.clear();
    start = undefined;
    blocked = false;
    verticalDistance = 0;
    startedOnContent = false;
  }

  function reset() {
    clearSession();
    suppressClick = false;
  }

  function begin(point: StepSwipePoint, allowed: boolean) {
    if (!pointers.size) {
      start = point;
      blocked = !allowed;
      verticalDistance = 0;
      suppressClick = false;
      startedOnContent = allowed;
    }
    pointers.add(point.pointerId);
    if (pointers.size > 1 || !allowed) blocked = true;
    if (pointers.size > 1 && startedOnContent) suppressClick = true;
  }

  function move(point: StepSwipePoint) {
    if (start?.pointerId === point.pointerId) {
      verticalDistance = Math.max(verticalDistance, Math.abs(point.y - start.y));
      if (startedOnContent && Math.hypot(point.x - start.x, point.y - start.y) > TAP_TOLERANCE) {
        suppressClick = true;
      }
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
    if (!pointers.size) clearSession();
    return direction;
  }

  function cancel(pointerId: number) {
    if (startedOnContent) suppressClick = true;
    pointers.delete(pointerId);
    blocked = true;
    if (!pointers.size) clearSession();
  }

  function consumeClick(): boolean {
    const suppressed = suppressClick;
    suppressClick = false;
    return suppressed;
  }

  return { begin, move, end, cancel, reset, consumeClick };
}
