import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { COLOR_PREPARATION_PARTS } from "../data/preparationParts";
import { AxleSizeComparison, AxleSizeDiagram } from "./AxleSizeComparison";

const shortAxle = COLOR_PREPARATION_PARTS.find((part) => part.id === "axle-4")!;
const longAxle = COLOR_PREPARATION_PARTS.find((part) => part.id === "axle-8")!;

describe("comparativo visual dos eixos", () => {
  it("aplica o tamanho diretamente, sem controles nem textos adicionais", () => {
    const html = renderToStaticMarkup(<AxleSizeComparison parts={[shortAxle, longAxle]} captionsVisible realSize />);
    expect(html).toContain("is-real-size");
    expect(html).toContain('style="width:calc(32.55mm * var(--physical-display-scale, 1))"');
    expect(html).toContain('style="width:calc(64.575mm * var(--physical-display-scale, 1))"');
    expect(html).not.toContain("<button");
    expect(html).not.toContain("PRÉVIA");
    expect(html).not.toContain("3,2 CM");
    expect(html).not.toContain("6,4 CM");
  });

  it.each([[shortAxle, "32.55mm", 4], [longAxle, "64.575mm", 8]] as const)(
    "dimensiona $0.id pelo comprimento, mantendo a régua em unidades LEGO",
    (part, frameWidth, units) => {
      const reference = part.axleSizeComparison!.references.find((item) => item.length === part.axleSizeComparison!.length)!;
      const html = renderToStaticMarkup(<AxleSizeDiagram reference={reference} sharedWidth realSize />);
      // A moldura inclui margens; somente o eixo mede 31/63 mm após a compensação.
      expect(html).toContain(`style="width:calc(${frameWidth} * var(--physical-display-scale, 1))"`);
      expect([...html.matchAll(/class="axle-size-ruler-number"[^>]*>(\d+)<\/text>/g)].map((match) => Number(match[1])))
        .toEqual(Array.from({ length: units }, (_, index) => index + 1));
      expect(html).toContain(`href="${part.image.src}"`);
      expect(html).not.toContain((part.id === shortAxle.id ? longAxle : shortAxle).image.src);
    },
  );

  it.each([shortAxle, longAxle])("mostra somente o eixo solicitado com tamanho e régua: $id", (part) => {
    const html = renderToStaticMarkup(<AxleSizeComparison parts={[part]} captionsVisible />);
    expect(html.match(/class="axle-size-row is-requested"/g)).toHaveLength(1);
    expect(html.match(/<image /g)).toHaveLength(1);
    expect(html).not.toContain((part.id === shortAxle.id ? longAxle : shortAxle).image.src);
    expect(html).toContain(`class="axle-size-row is-requested" data-axle-length="${part.axleSizeComparison!.length}"`);
    expect(html).not.toContain("REFERÊNCIA");
    expect(html).toContain('class="axle-size-measure"');
    const ruler = html.match(/<g class="axle-size-ruler">[\s\S]*?<\/g>/)?.[0];
    expect([...ruler!.matchAll(/class="axle-size-ruler-number"[^>]*>(\d+)<\/text>/g)].map((match) => Number(match[1])))
      .toEqual(Array.from({ length: part.axleSizeComparison!.length }, (_, index) => index + 1));
    expect(html).not.toContain('class="axle-size-number"');
    expect(html).toContain(`viewBox="0 0 ${part.id === shortAxle.id ? 336 : 656} 144"`);
    expect(html).toContain('aria-label="TAMANHO DOS EIXOS NECESSÁRIOS"');
    expect(html).not.toContain("checkbox");
  });

  it("preserva as imagens originais e suas proporções ao centralizar os eixos", () => {
    const html = renderToStaticMarkup(<AxleSizeComparison parts={[shortAxle, longAxle]} captionsVisible />);
    expect(html).toContain('x="8" y="0" width="320" height="80"');
    expect(html).toContain('x="8" y="0" width="640" height="80"');
    expect(html.match(/preserveAspectRatio="xMinYMid meet"/g)).toHaveLength(2);
    expect(html.match(/transform="rotate\(-27\)"/g)).toHaveLength(2);
    expect(html).toContain('href="' + shortAxle.image.src + '"');
    expect(html).toContain('href="' + longAxle.image.src + '"');
    expect(html).toContain('d="M8 92H328"');
    expect(html).toContain('d="M8 92H648"');
    expect(html).not.toContain("is-reference");
  });

  it("respeita o controle de legendas, mantendo os números da marcação e a acessibilidade", () => {
    const html = renderToStaticMarkup(<AxleSizeComparison parts={[shortAxle]} captionsVisible={false} />);
    expect(html).not.toContain('class="axle-size-caption"');
    expect(html.match(/class="axle-size-ruler-number"/g)).toHaveLength(4);
    expect(html).toContain('class="axle-size-ruler-number" x="328" y="120">4</text>');
    expect(html).not.toContain('>8</text>');
    expect(html).not.toContain(longAxle.image.src);
    expect(html).toContain('aria-label="EIXO CURTO, TAMANHO 4, PEÇA NECESSÁRIA, UNIDADE 1 DE 1"');
  });

  it("oferece confirmação apenas para unidades solicitadas, sem mostrar outro eixo", () => {
    const renderChoice = vi.fn((part, index, visual) => <label className="axle-size-choice">
      {visual}<input type="checkbox" aria-label={`${part.id}:${index}`} />
    </label>);
    const html = renderToStaticMarkup(<AxleSizeComparison parts={[{ ...shortAxle, quantity: 2 }]}
      captionsVisible renderChoice={renderChoice} />);
    expect(renderChoice).toHaveBeenCalledTimes(2);
    expect(html.match(/type="checkbox"/g)).toHaveLength(2);
    expect(html.match(/<image /g)).toHaveLength(2);
    expect(html.match(/viewBox="0 0 656 144"/g)).toHaveLength(2);
    expect(html).not.toContain(longAxle.image.src);
    expect(html).toContain('aria-label="axle-4:0"');
    expect(html).toContain('aria-label="axle-4:1"');
    expect(html).not.toContain('aria-label="axle-8:');
  });

  it("não cria conteúdo quando nenhuma peça possui comparação de eixos", () => {
    expect(renderToStaticMarkup(<AxleSizeComparison parts={[]} captionsVisible />)).toBe("");
  });
});
