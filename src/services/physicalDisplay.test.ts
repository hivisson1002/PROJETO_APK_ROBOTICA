import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const native = vi.hoisted(() => ({ getPlatform: vi.fn(), getMetrics: vi.fn() }));
vi.mock("@capacitor/core", () => ({
  Capacitor: { getPlatform: native.getPlatform },
  registerPlugin: () => ({ getMetrics: native.getMetrics }),
}));

import { initializePhysicalDisplayScale } from "./physicalDisplay";

const setProperty = vi.fn();
beforeEach(() => {
  vi.clearAllMocks();
  native.getPlatform.mockReturnValue("android");
  native.getMetrics.mockResolvedValue({ horizontalDpi: 175.172 });
  vi.stubGlobal("window", { devicePixelRatio: 1.25 });
  vi.stubGlobal("document", { documentElement: { style: { setProperty } } });
});
afterEach(() => vi.unstubAllGlobals());

describe("escala física da tela", () => {
  it("aplica a compensação do Android somente à variável usada pelos eixos", async () => {
    await initializePhysicalDisplayScale();
    expect(native.getMetrics).toHaveBeenCalledOnce();
    expect(setProperty).toHaveBeenCalledExactlyOnceWith("--physical-display-scale", String(175.172 / (96 * 1.25)));
  });

  it("mantém a prévia do navegador sem consultar um plugin nativo", async () => {
    native.getPlatform.mockReturnValue("web");
    await initializePhysicalDisplayScale();
    expect(native.getMetrics).not.toHaveBeenCalled();
    expect(setProperty).not.toHaveBeenCalled();
  });

  it("preserva o funcionamento da montagem se a consulta nativa não estiver disponível", async () => {
    native.getMetrics.mockRejectedValue(new Error("Plugin indisponível"));
    await expect(initializePhysicalDisplayScale()).resolves.toBeUndefined();
    expect(setProperty).not.toHaveBeenCalled();
  });
});
