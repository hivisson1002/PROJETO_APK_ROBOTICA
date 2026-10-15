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
    expect(gain.gain.exponentialRampToValueAtTime).toHaveBeenNthCalledWith(1, 0.11, 5.015);
    expect(gain.gain.exponentialRampToValueAtTime).toHaveBeenNthCalledWith(2, 0.001, 5.25);
    expect(context.createOscillator).toHaveBeenCalledTimes(2);
    expect(setTimeout).toHaveBeenCalledWith(expect.any(Function), 400);
    setTimeout.mock.calls[0][0]();
    expect(context.close).toHaveBeenCalledOnce();
  });

  it("continua funcionando quando o dispositivo não oferece áudio", () => {
    vi.stubGlobal("window", {});
    expect(() => browserPositiveSoundPlayer.play()).not.toThrow();
  });

  it("não interrompe a interface quando o dispositivo bloqueia o áudio", () => {
    vi.stubGlobal("window", {
      AudioContext: vi.fn(function () { throw new Error("Áudio bloqueado"); }),
    });
    expect(() => browserPositiveSoundPlayer.play()).not.toThrow();
  });
});
