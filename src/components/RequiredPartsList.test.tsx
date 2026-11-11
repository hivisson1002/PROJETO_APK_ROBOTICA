import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { COLOR_UPDATED_ASSEMBLY_STEPS } from "../data/colorUpdatedSteps";
import { COLOR_PREPARATION_PARTS } from "../data/preparationParts";
import { getSteps } from "../data/projects";
import { RequiredPartsList } from "./RequiredPartsList";

describe("peças individuais de cada passo", () => {
  it.each([1, 2, 3] as const)("reutiliza a proporção das engrenagens e buchas nas peças necessárias do modo %i", (mode) => {
    for (const id of ["small-gear", "yellow-bush", "gray-spacer"]) {
      const catalogPart = COLOR_PREPARATION_PARTS.find((part) => part.id === id)!;
      const step = getSteps("color", mode).find((item) => item.requiredParts?.some((part) => part.id === id))!;
      const part = step.requiredParts!.find((part) => part.id === id)!;
      const html = renderToStaticMarkup(<RequiredPartsList parts={[part]} captionsVisible />);
      expect(part.imageScale).toBe(catalogPart.imageScale);
      expect(html).toContain(`transform:scale(${catalogPart.imageScale})`);
      expect(html.match(/<img /g)).toHaveLength(part.quantity);
    }
  });

  it.each([1, 2, 3] as const)("mostra apenas o eixo necessário com tamanho e régua nos passos do modo %i", (mode) => {
    for (const id of ["axle-4", "axle-8"]) {
      const step = getSteps("color", mode).find((item) => item.requiredParts?.some((part) => part.id === id))!;
      const html = renderToStaticMarkup(<RequiredPartsList parts={step.requiredParts!} captionsVisible />);
      expect(html.match(/class="axle-size-comparison"/g)).toHaveLength(1);
      expect(html).toContain('class="step-parts has-axle"');
      expect(html.match(/class="axle-size-row is-requested"/g)).toHaveLength(1);
      const otherAxle = COLOR_PREPARATION_PARTS.find((part) => part.id === (id === "axle-4" ? "axle-8" : "axle-4"))!;
      expect(html).not.toContain(otherAxle.image.src);
      expect(html).not.toContain("REFERÊNCIA");
      expect(html).toContain('class="axle-size-measure"');
      expect(html.match(/class="axle-size-ruler-number"/g)).toHaveLength(id === "axle-4" ? 4 : 8);
      expect(html).toContain(`class="axle-size-ruler-number" x="${id === "axle-4" ? 328 : 648}" y="120">${id === "axle-4" ? 4 : 8}</text>`);
      expect(html).not.toContain('class="axle-size-number"');
      expect(step.requiredParts!.find((part) => part.id === id)!.quantity).toBe(1);
    }
  });

  it("não duplica o comparativo quando ambos os tamanhos são solicitados", () => {
    const axles = COLOR_PREPARATION_PARTS.filter((part) => part.axleSizeComparison);
    const html = renderToStaticMarkup(<RequiredPartsList parts={axles} captionsVisible />);
    expect(html.match(/class="axle-size-comparison"/g)).toHaveLength(1);
    expect(html.match(/class="axle-size-row is-requested"/g)).toHaveLength(2);
    expect(html.match(/<figure /g)).toHaveLength(1);
    expect(html).not.toContain("is-reference");
  });

  it.each([42, 44])("centraliza e empilha as duas peças iguais no passo %i, sem alterar sua quantidade", (stepNumber) => {
    const steps = getSteps("color", 1).filter((step) => !step.isPreview && !step.isPreparation);
    const parts = steps[stepNumber - 1].requiredParts!;
    const html = renderToStaticMarkup(<RequiredPartsList parts={parts} captionsVisible />);
    expect(parts).toHaveLength(1);
    expect(parts[0].quantity).toBe(2);
    expect(html).toContain('class="step-parts repeated-type"');
    expect(html).toContain('class="step-part-images repeated-pieces"');
    expect(html.match(/<img /g)).toHaveLength(2);
    expect(html).toContain(parts[0].name);
    if (stepNumber === 44) expect(html).toContain("TAMANHO 8");
    expect(html).not.toContain("has-axle");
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
    expect(html).not.toContain("repeated-type");
    expect(html).not.toContain("repeated-pieces");
  });

  it("preserva a organização quando há mais de um tipo de peça", () => {
    const parts = COLOR_UPDATED_ASSEMBLY_STEPS.find((step) => step.sourceFile === "8.png")!.requiredParts!;
    const html = renderToStaticMarkup(<RequiredPartsList parts={parts} captionsVisible />);
    expect(html).not.toContain("single-piece");
    expect(html.match(/<figure /g)).toHaveLength(2);
  });
});
