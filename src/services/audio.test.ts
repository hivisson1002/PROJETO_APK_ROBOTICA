import { afterEach, describe, expect, it, vi } from "vitest";
import { browserPositiveSoundPlayer } from "./audio";

afterEach(() => vi.unstubAllGlobals());

describe("aviso sonoro de conclusão", () => {
  it("aumenta o volume com entrada e saída suaves e encerra o contexto", () => {
    const gain = {
      gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() },
      connect: vi.fn(),
    };
    const context = {
      currentTime: 5,
      destination: {},
      createGain: vi.fn(() => gain),
      createOscillator: vi.fn(() => ({
        type: "", frequency: { value: 0 }, connect: vi.fn(), start: vi.fn(), stop: vi.fn(),
      })),
      close: vi.fn(() => Promise.resolve()),
    };
    const setTimeout = vi.fn();
    vi.stubGlobal("window", {
      AudioContext: vi.fn(function () { return context; }),
      setTimeout,
    });

    browserPositiveSoundPlayer.play();

    expect(gain.gain.setValueAtTime).toHaveBeenCalledWith(0.001, 5);
    expect(gain.gain.exponentialRampToValueAtTime).toHaveBeenNthCalledWith(1, 0.13, 5.025);
    expect(gain.gain.exponentialRampToValueAtTime).toHaveBeenNthCalledWith(2, 0.001, 5.42);
    expect(context.createOscillator).toHaveBeenCalledTimes(2);
    const oscillators = context.createOscillator.mock.results.map(({ value }) => value);
    expect(oscillators.map((oscillator) => oscillator.frequency.value)).toEqual([523.25, 659.25]);
    expect(oscillators[0].start).toHaveBeenCalledWith(5);
    expect(oscillators[1].start).toHaveBeenCalledWith(5.11);
    for (const oscillator of oscillators) {
      expect(oscillator.type).toBe("sine");
      expect(oscillator.stop).toHaveBeenCalledWith(5.42);
    }
    expect(setTimeout).toHaveBeenCalledWith(expect.any(Function), 600);
    setTimeout.mock.calls[0][0]();
    expect(context.close).toHaveBeenCalledOnce();
  });

  it("continua funcionando quando o dispositivo não oferece áudio", () => {
    vi.stubGlobal("window", {});
    expect(() => browserPositiveSoundPlayer.play()).not.toThrow();
  });

  it("tenta reativar o áudio suspenso sem interromper a interface se o dispositivo recusar", async () => {
    const resume = vi.fn(() => Promise.reject(new Error("Áudio suspenso")));
    vi.stubGlobal("window", {
      AudioContext: vi.fn(function () {
        return {
          state: "suspended", resume, currentTime: 0, destination: {},
          createGain: () => ({
            gain: { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, connect: vi.fn(),
          }),
          createOscillator: () => ({ type: "", frequency: { value: 0 }, connect: vi.fn(), start: vi.fn(), stop: vi.fn() }),
          close: () => Promise.resolve(),
        };
      }),
      setTimeout: vi.fn(),
    });
    expect(() => browserPositiveSoundPlayer.play()).not.toThrow();
    expect(resume).toHaveBeenCalledOnce();
    await Promise.resolve();
  });

  it("não interrompe a interface quando o dispositivo bloqueia o áudio", () => {
    vi.stubGlobal("window", {
      AudioContext: vi.fn(function () { throw new Error("Áudio bloqueado"); }),
    });
    expect(() => browserPositiveSoundPlayer.play()).not.toThrow();
  });
});
