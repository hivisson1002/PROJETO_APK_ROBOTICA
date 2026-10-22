import { useCallback, useEffect, useMemo, useState } from "react";
import { createStepTransition, type StepTransitionPhase } from "../presentation/stepTransition";

export function useStepTransition(active: boolean) {
  const [phase, setPhase] = useState<StepTransitionPhase>("idle");
  const transition = useMemo(() => createStepTransition(setPhase, (callback, delay) => {
    const timer = window.setTimeout(callback, delay);
    return () => window.clearTimeout(timer);
  }), []);

  useEffect(() => {
    if (!active) transition.cancel();
  }, [active, transition]);

  useEffect(() => () => transition.cancel(), [transition]);

  const start = useCallback((changeStep: () => void, onFeedback?: () => void) => {
    if (!active) return false;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    return transition.start(changeStep, { reducedMotion, onFeedback });
  }, [active, transition]);

  return { phase, start, cancel: transition.cancel, isTransitioning: phase !== "idle" };
}
