import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createStepTransition, STEP_TRANSITION_TIMING } from "./stepTransition";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function createTransition() {
  const onPhaseChange = vi.fn();
  const schedule = vi.fn((callback: () => void, delay: number) => {
    const timer = setTimeout(callback, delay);
    return () => clearTimeout(timer);
  });
  return { ...createStepTransition(onPhaseChange, schedule), onPhaseChange, schedule };
}

describe("esmaecimento entre passos", () => {
  it("mantém o passo anterior até terminar a saída e só libera a navegação após a entrada", () => {
    const transition = createTransition();
    const changeStep = vi.fn();
    expect(transition.start(changeStep)).toBe(true);
    expect(transition.onPhaseChange).toHaveBeenLastCalledWith("leaving");
    vi.advanceTimersByTime(STEP_TRANSITION_TIMING.fadeOut - 1);
    expect(changeStep).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(changeStep).toHaveBeenCalledOnce();
    expect(transition.onPhaseChange).toHaveBeenLastCalledWith("entering");
    vi.advanceTimersByTime(STEP_TRANSITION_TIMING.fadeIn);
    expect(transition.onPhaseChange.mock.calls.map(([phase]) => phase)).toEqual(["leaving", "entering", "idle"]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("ignora toques repetidos durante saída e entrada, sem acumular avanços", () => {
    const transition = createTransition();
    const first = vi.fn();
    const repeated = vi.fn();
    transition.start(first);
    expect(transition.start(repeated)).toBe(false);
    vi.advanceTimersByTime(STEP_TRANSITION_TIMING.fadeOut);
    expect(transition.start(repeated)).toBe(false);
    vi.advanceTimersByTime(STEP_TRANSITION_TIMING.fadeIn);
    expect(repeated).not.toHaveBeenCalled();
    expect(first).toHaveBeenCalledOnce();
    expect(transition.start(repeated)).toBe(true);
    vi.runAllTimers();
    expect(repeated).toHaveBeenCalledOnce();
  });

  it("cancela a troca pendente ao sair do guia e permite uma nova transição", () => {
    const transition = createTransition();
    const previousGuide = vi.fn();
    transition.start(previousGuide);
    transition.cancel();
    // Mesmo uma tarefa já retirada da fila não pode alterar o guia antigo.
    transition.schedule.mock.calls[0][0]();
    vi.runAllTimers();
    expect(previousGuide).not.toHaveBeenCalled();
    expect(transition.onPhaseChange).toHaveBeenLastCalledWith("idle");
    expect(vi.getTimerCount()).toBe(0);
    const nextGuide = vi.fn();
    expect(transition.start(nextGuide)).toBe(true);
    vi.runAllTimers();
    expect(nextGuide).toHaveBeenCalledOnce();
  });

  it("cancela a entrada sem reaplicar a troca que já ocorreu", () => {
    const transition = createTransition();
    const changeStep = vi.fn();
    transition.start(changeStep);
    vi.advanceTimersByTime(STEP_TRANSITION_TIMING.fadeOut);
    transition.cancel();
    vi.runAllTimers();
    expect(changeStep).toHaveBeenCalledOnce();
    expect(transition.onPhaseChange).toHaveBeenLastCalledWith("idle");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("troca imediatamente e sem temporizadores com movimento reduzido", () => {
    const transition = createTransition();
    const changeStep = vi.fn();
    expect(transition.start(changeStep, { reducedMotion: true })).toBe(true);
    expect(changeStep).toHaveBeenCalledOnce();
    expect(transition.onPhaseChange).not.toHaveBeenCalled();
    expect(transition.schedule).not.toHaveBeenCalled();
  });

  it("restaura o estado se a aplicação da troca falhar", () => {
    const transition = createTransition();
    transition.start(() => { throw new Error("Troca interrompida"); });
    expect(() => vi.advanceTimersByTime(STEP_TRANSITION_TIMING.fadeOut)).toThrow("Troca interrompida");
    expect(transition.onPhaseChange).toHaveBeenLastCalledWith("idle");
    expect(transition.start(vi.fn())).toBe(true);
    vi.runAllTimers();
  });

  it("não inicia a entrada se a troca cancelar o próprio fluxo", () => {
    const transition = createTransition();
    transition.start(() => transition.cancel());
    vi.runAllTimers();
    expect(transition.onPhaseChange.mock.calls.map(([phase]) => phase)).toEqual(["leaving", "idle"]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("inicia o reforço na saída e mantém a troca em 640 ms, sem esperar a estrela", () => {
    const transition = createTransition();
    const changeStep = vi.fn();
    const onFeedback = vi.fn();
    transition.start(changeStep, { onFeedback });
    expect(transition.onPhaseChange).toHaveBeenLastCalledWith("feedback");
    expect(onFeedback).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(STEP_TRANSITION_TIMING.fadeOut - 1);
    expect(changeStep).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(changeStep).toHaveBeenCalledOnce();
    expect(transition.onPhaseChange).toHaveBeenLastCalledWith("entering");
    vi.advanceTimersByTime(STEP_TRANSITION_TIMING.fadeIn);
    expect(transition.onPhaseChange.mock.calls.map(([phase]) => phase)).toEqual([
      "feedback", "entering", "idle",
    ]);
    expect(transition.schedule.mock.calls.map(([, delay]) => delay)).toEqual([280, 360]);
    expect(onFeedback).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("não acumula avanços nem repete o som durante o reforço", () => {
    const transition = createTransition();
    const onFeedback = vi.fn();
    const repeated = vi.fn();
    transition.start(vi.fn(), { onFeedback });
    expect(transition.start(repeated, { onFeedback })).toBe(false);
    vi.advanceTimersByTime(STEP_TRANSITION_TIMING.fadeOut);
    expect(transition.start(repeated, { onFeedback })).toBe(false);
    vi.runAllTimers();
    expect(onFeedback).toHaveBeenCalledOnce();
    expect(repeated).not.toHaveBeenCalled();
  });

  it("cancela o reforço sem abrir o próximo passo, inclusive se uma tarefa antiga já saiu da fila", () => {
    const transition = createTransition();
    const changeStep = vi.fn();
    transition.start(changeStep, { onFeedback: vi.fn() });
    const pendingEntry = transition.schedule.mock.calls[0][0];
    transition.cancel();
    expect(transition.onPhaseChange).toHaveBeenLastCalledWith("idle");
    expect(vi.getTimerCount()).toBe(0);
    transition.start(vi.fn());
    pendingEntry();
    vi.runAllTimers();
    expect(changeStep).not.toHaveBeenCalled();
  });

  it("não atrasa a troca com movimento reduzido e mantém o retorno sonoro", () => {
    const transition = createTransition();
    const changeStep = vi.fn();
    const onFeedback = vi.fn();
    transition.start(changeStep, { reducedMotion: true, onFeedback });
    expect(onFeedback).toHaveBeenCalledOnce();
    expect(changeStep).toHaveBeenCalledOnce();
    expect(onFeedback.mock.invocationCallOrder[0]).toBeLessThan(changeStep.mock.invocationCallOrder[0]);
    expect(transition.onPhaseChange).not.toHaveBeenCalled();
    expect(transition.schedule).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("restaura o fluxo caso o retorno de reforço falhe", () => {
    const transition = createTransition();
    const changeStep = vi.fn();
    expect(() => transition.start(changeStep, {
      onFeedback: () => { throw new Error("Reforço interrompido"); },
    })).toThrow("Reforço interrompido");
    expect(transition.onPhaseChange).toHaveBeenLastCalledWith("idle");
    expect(changeStep).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
    expect(transition.start(vi.fn())).toBe(true);
    vi.runAllTimers();
  });

  it("não deixa temporizadores ativos se o reforço cancelar o próprio fluxo", () => {
    const transition = createTransition();
    const changeStep = vi.fn();
    transition.start(changeStep, { onFeedback: () => transition.cancel() });
    vi.runAllTimers();
    expect(changeStep).not.toHaveBeenCalled();
    expect(transition.onPhaseChange.mock.calls.map(([phase]) => phase)).toEqual(["feedback", "idle"]);
    expect(vi.getTimerCount()).toBe(0);
  });
});
