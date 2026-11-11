import { describe, expect, it } from "vitest";
import { keepsGuideVisible } from "./screenNavigation";

describe("transição da confirmação de saída", () => {
  it("mantém a montagem parada ao abrir e cancelar o aviso", () => {
    expect(keepsGuideVisible("guide", "assembly-exit")).toBe(true);
    expect(keepsGuideVisible("assembly-exit", "guide")).toBe(true);
  });

  it("preserva a transição normal ao sair e nas demais telas", () => {
    expect(keepsGuideVisible("assembly-exit", "modes")).toBe(false);
    expect(keepsGuideVisible("guide", "modes")).toBe(false);
    expect(keepsGuideVisible("modes", "guide")).toBe(false);
    expect(keepsGuideVisible("guide", "assembly-start")).toBe(false);
    expect(keepsGuideVisible("assembly-start", "guide")).toBe(false);
  });
});
