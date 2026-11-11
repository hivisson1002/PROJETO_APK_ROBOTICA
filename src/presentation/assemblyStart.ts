export const ASSEMBLY_START_DURATION_MS = 4000;

type Schedule = (callback: () => void, delay: number) => () => void;

// O botão e o prazo compartilham a mesma conclusão, sem executar o avanço duas vezes.
export function createAssemblyStartCountdown(onStart: () => void, schedule: Schedule) {
  let running = false;
  let generation = 0;
  let cancelTimer: (() => void) | undefined;

  function cancel() {
    generation++;
    running = false;
    cancelTimer?.();
    cancelTimer = undefined;
  }

  function finish() {
    if (!running) return;
    cancel();
    onStart();
  }

  function start() {
    cancel();
    running = true;
    const current = generation;
    cancelTimer = schedule(() => {
      if (current === generation) finish();
    }, ASSEMBLY_START_DURATION_MS);
  }

  return { start, finish, cancel };
}
