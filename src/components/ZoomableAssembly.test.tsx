import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ZoomableAssembly } from "./ZoomableAssembly";

describe("área de ampliação", () => {
  it("identifica a peça quando a área é reutilizada na preparação", () => {
    const html = renderToStaticMarkup(<ZoomableAssembly active ariaLabel="AMPLIAÇÃO: BUCHA 1/2">
      <img src="/bucha.png" alt="" />
    </ZoomableAssembly>);
    expect(html).toContain('aria-label="AMPLIAÇÃO: BUCHA 1/2"');
    expect(html).not.toContain('aria-label="AMPLIAÇÃO DA MONTAGEM"');
    expect(html).toContain('translate(0px, 0px) scale(1)');
  });

  it("começa no tamanho original, sem ocupar uma nova linha de controles", () => {
    const html = renderToStaticMarkup(<ZoomableAssembly active><img src="/montagem.png" alt="MONTAGEM" /></ZoomableAssembly>);
    expect(html).toContain('class="assembly-zoom" data-zoomed="false"');
    expect(html).toContain('translate(0px, 0px) scale(1)');
    expect(html).toContain('src="/montagem.png"');
    expect(html).not.toContain('class="assembly-zoom-reset"');
    expect(html).toContain('tabindex="0"');
    expect(html).toContain("SE QUISER AMPLIAR");
  });

  it("não acrescenta uma parada de teclado quando o guia está inativo", () => {
    const html = renderToStaticMarkup(<ZoomableAssembly active={false}><span>MONTAGEM</span></ZoomableAssembly>);
    expect(html).toContain('tabindex="-1"');
    expect(html).toContain('data-zoomed="false"');
  });

  it("demonstra uma mão abrindo polegar e indicador na diagonal, sem som ou zoom automático", () => {
    const html = renderToStaticMarkup(<ZoomableAssembly active showGestureHint><span>MONTAGEM</span></ZoomableAssembly>);
    expect(html).toContain('class="assembly-zoom-hint" aria-hidden="true"');
    expect(html).toContain('--pinch-hint-duration:4500ms');
    expect(html).toContain("AFASTE DOIS DEDOS PARA AMPLIAR");
    expect(html).toContain('viewBox="0 0 112 104"');
    expect(html.match(/class="pinch-hint-hand"/g)).toHaveLength(1);
    expect(html).toContain('class="pinch-hint-upper-arrow"');
    expect(html).toContain('class="pinch-hint-lower-arrow"');
    expect(html).toContain('translate(0px, 0px) scale(1)');
    expect(html).not.toContain("<audio");
  });

  it("mantém o desenho da dica, mas oculta sua legenda pelo AA", () => {
    const html = renderToStaticMarkup(<ZoomableAssembly active showGestureHint captionsVisible={false}>
      <span>MONTAGEM</span>
    </ZoomableAssembly>);
    expect(html).toContain('class="assembly-zoom-hint"');
    expect(html).not.toContain("AFASTE DOIS DEDOS PARA AMPLIAR");
    expect(html).toContain('viewBox="0 0 112 104"');
    expect(html.match(/class="pinch-hint-hand"/g)).toHaveLength(1);
  });

  it("não exibe a dica fora do primeiro passo nem quando o guia está inativo", () => {
    const normal = renderToStaticMarkup(<ZoomableAssembly active><span>MONTAGEM</span></ZoomableAssembly>);
    const inactive = renderToStaticMarkup(<ZoomableAssembly active={false} showGestureHint><span>MONTAGEM</span></ZoomableAssembly>);
    expect(normal).not.toContain('class="assembly-zoom-hint"');
    expect(inactive).not.toContain('class="assembly-zoom-hint"');
  });
});
