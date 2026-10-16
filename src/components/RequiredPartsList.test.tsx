import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { COLOR_UPDATED_ASSEMBLY_STEPS } from "../data/colorUpdatedSteps";
import { RequiredPartsList } from "./RequiredPartsList";

describe("peças individuais de cada passo", () => {
  it("repete as duas peças solicitadas, sem transformar tamanho em quantidade", () => {
    const parts = COLOR_UPDATED_ASSEMBLY_STEPS.find((step) => step.sourceFile === "42.png")!.requiredParts!;
    const html = renderToStaticMarkup(<RequiredPartsList parts={parts} captionsVisible />);
    expect(html.match(/<img /g)).toHaveLength(2);
    expect(html).toContain("VIGA AZUL EM L");
    expect(html).toContain("TAMANHO 8");
    expect(html).toContain("quantidade: 2");
    expect(html).not.toContain("checkbox");
    expect(html).not.toContain("single-piece");
  });

  it("numera os furos das vigas também no painel de peças", () => {
    const parts = COLOR_UPDATED_ASSEMBLY_STEPS[0].requiredParts!;
    const html = renderToStaticMarkup(<RequiredPartsList parts={parts} captionsVisible={false} />);
    expect(html.match(/class="beam-hole-number"/g)).toHaveLength(9);
    expect(html).not.toContain("<figcaption");
    expect(html).toContain('aria-label="VIGA BRANCA, 9 FUROS, quantidade: 1"');
    expect(html).toContain('class="step-parts single-piece"');
  });

  it("centraliza uma única unidade junto com o nome e o tamanho", () => {
    const parts = COLOR_UPDATED_ASSEMBLY_STEPS[0].requiredParts!;
    const html = renderToStaticMarkup(<RequiredPartsList parts={parts} captionsVisible />);
    expect(html).toContain('class="step-parts single-piece"');
    expect(html).toContain('<figcaption class="preparation-caption">');
    expect(html).toContain("VIGA BRANCA");
    expect(html).toContain("9 FUROS");
  });

  it("preserva a organização quando há mais de um tipo de peça", () => {
    const parts = COLOR_UPDATED_ASSEMBLY_STEPS.find((step) => step.sourceFile === "8.png")!.requiredParts!;
    const html = renderToStaticMarkup(<RequiredPartsList parts={parts} captionsVisible />);
    expect(html).not.toContain("single-piece");
    expect(html.match(/<figure /g)).toHaveLength(2);
  });
});
