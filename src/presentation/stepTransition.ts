export type StepTransitionPhase = "idle" | "leaving" | "feedback" | "entering";

export const STEP_TRANSITION_TIMING = { fadeOut: 280, fadeIn: 360 } as const;

type StepTransitionOptions = { reducedMotion?: boolean; onFeedback?: () => void };

type ScheduleTransition = (callback: () => void, delay: number) => () => void;

// Controla apenas o tempo da apresentação; não decide qual passo deve aparecer.
export function createStepTransition(
  onPhaseChange: (phase: StepTransitionPhase) => void,
  schedule: ScheduleTransition,
) {
  let running = false;
  let generation = 0;
  let cancelTimer: (() => void) | undefined;

  function cancel() {
    generation++;
    cancelTimer?.();
    cancelTimer = undefined;
    if (running) {
      running = false;
      onPhaseChange("idle");
    }
  }

  function start(changeStep: () => void, { reducedMotion = false, onFeedback }: StepTransitionOptions = {}): boolean {
    if (running) return false;
    if (reducedMotion) {
      onFeedback?.();
      changeStep();
      return true;
    }

    running = true;
    const currentGeneration = ++generation;
    function enter() {
      if (currentGeneration !== generation) return;
      cancelTimer = undefined;
      try {
        changeStep();
      } catch (error) {
        cancel();
        throw error;
      }
      if (currentGeneration !== generation) return;
      onPhaseChange("entering");
      cancelTimer = schedule(() => {
        if (currentGeneration !== generation) return;
        cancelTimer = undefined;
        running = false;
        onPhaseChange("idle");
      }, STEP_TRANSITION_TIMING.fadeIn);
    }

    // O reforço ocupa a saída do passo atual, sem um intervalo adicional.
    onPhaseChange(onFeedback ? "feedback" : "leaving");
    try {
      onFeedback?.();
    } catch (error) {
      cancel();
      throw error;
    }
    if (currentGeneration !== generation) return true;
    cancelTimer = schedule(enter, STEP_TRANSITION_TIMING.fadeOut);
    return true;
  }

  return { start, cancel };
}
