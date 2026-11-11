import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ASSEMBLY_START_DURATION_MS, createAssemblyStartCountdown } from "./assemblyStart";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function createCountdown() {
  const onStart = vi.fn();
  const schedule = vi.fn((callback: () => void, delay: number) => {
    const timer = setTimeout(callback, delay);
    return () => clearTimeout(timer);
  });
  return { ...createAssemblyStartCountdown(onStart, schedule), onStart, schedule };
}

describe("passagem para o início da montagem", () => {
  it("permanece por quatro segundos e continua uma única vez", () => {
    const countdown = createCountdown();
    countdown.start();
    expect(ASSEMBLY_START_DURATION_MS).toBe(4000);
    vi.advanceTimersByTime(3999);
    expect(countdown.onStart).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(countdown.onStart).toHaveBeenCalledOnce();
    countdown.finish();
    expect(countdown.onStart).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("permite começar imediatamente, cancelando o avanço automático e os toques repetidos", () => {
    const countdown = createCountdown();
    countdown.start();
    vi.advanceTimersByTime(500);
    countdown.finish();
    countdown.finish();
    vi.runAllTimers();
    expect(countdown.onStart).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("cancela o início pendente quando a tela deixa de estar ativa", () => {
    const countdown = createCountdown();
    countdown.start();
    countdown.cancel();
    countdown.finish();
    vi.runAllTimers();
    expect(countdown.onStart).not.toHaveBeenCalled();
  });

  it("ignora uma tarefa antiga após cancelar e iniciar uma nova passagem", () => {
    const countdown = createCountdown();
    countdown.start();
    const oldTask = countdown.schedule.mock.calls[0][0];
    countdown.cancel();
    countdown.start();
    oldTask();
    expect(countdown.onStart).not.toHaveBeenCalled();
    vi.advanceTimersByTime(4000);
    expect(countdown.onStart).toHaveBeenCalledOnce();
  });

  it("não continua antes de iniciar e reinicia o prazo sem manter dois temporizadores", () => {
    const countdown = createCountdown();
    countdown.finish();
    expect(countdown.onStart).not.toHaveBeenCalled();
    countdown.start();
    vi.advanceTimersByTime(2000);
    countdown.start();
    vi.advanceTimersByTime(3999);
    expect(countdown.onStart).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(countdown.onStart).toHaveBeenCalledOnce();
  });
});
