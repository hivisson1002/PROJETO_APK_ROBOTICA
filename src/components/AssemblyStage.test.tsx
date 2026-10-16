import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { COLOR_UPDATED_ASSEMBLY_STEPS } from "../data/colorUpdatedSteps";
import { AssemblyStage } from "./AssemblyStage";

describe("mídia do encaixe", () => {
  it("apresenta o conjunto em um rotor, com a vista final e o botão de repetição", () => {
    const step = COLOR_UPDATED_ASSEMBLY_STEPS.find((item) => item.orientationDemo)!;
    const html = renderToStaticMarkup(<AssemblyStage step={step} mode={1} currentAssemblyStep={18} projectIcon="🎨" />);
    expect(html).not.toContain("<video");
    expect(html).toContain("passo-18.png");
    expect(html).toContain("orientacao-depois.png");
    expect(html).toContain('class="orientation-rotor"');
    expect(html).toContain('class="orientation-image-before"');
    expect(html).toContain('class="orientation-image-after"');
    expect(html).toContain('class="orientation-caption-turn">GIRE O CONJUNTO');
    expect(html).toContain('aria-label="REPETIR A DEMONSTRAÇÃO DA VIRADA"');
    expect(html).toContain('role="group"');
  });

  it("desmonta a sequência quando o guia não está ativo", () => {
    const step = COLOR_UPDATED_ASSEMBLY_STEPS.find((item) => item.orientationDemo)!;
    const html = renderToStaticMarkup(<AssemblyStage step={step} mode={1} currentAssemblyStep={18} projectIcon="🎨" active={false} />);
    expect(html).not.toContain("orientation-demo-frames");
    expect(html).not.toContain("<img");
  });

  it("oculta as legendas sem remover as imagens ou o controle de repetição", () => {
    const step = COLOR_UPDATED_ASSEMBLY_STEPS.find((item) => item.orientationDemo)!;
    const html = renderToStaticMarkup(<AssemblyStage step={step} mode={1} currentAssemblyStep={18} projectIcon="🎨" captionsVisible={false} />);
    expect(html).toContain('class="orientation-captions" hidden=""');
    expect(html.match(/<img /g)).toHaveLength(2);
    expect(html).toContain("orientation-replay");
  });

  it("aguarda as duas imagens antes de iniciar o giro e habilitar a repetição", () => {
    const step = COLOR_UPDATED_ASSEMBLY_STEPS.find((item) => item.orientationDemo)!;
    const html = renderToStaticMarkup(<AssemblyStage step={step} mode={1} currentAssemblyStep={18} projectIcon="🎨" />);
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('class="orientation-demo-frames is-loading"');
    expect(html).toContain('disabled=""');
  });

  it("sobrepõe a numeração sem alterar a imagem da montagem", () => {
    const html = renderToStaticMarkup(<AssemblyStage step={COLOR_UPDATED_ASSEMBLY_STEPS[0]} mode={1} currentAssemblyStep={1} projectIcon="🎨" />);
    expect(html).toContain("passo-01.png");
    expect(html.match(/class="beam-hole-number"/g)).toHaveLength(9);
  });

  it("reutiliza a animação com giro horizontal e legendas próprias no novo passo", () => {
    const step = COLOR_UPDATED_ASSEMBLY_STEPS.find((item) => item.orientationDemo?.rotation === "flip")!;
    const html = renderToStaticMarkup(<AssemblyStage step={step} mode={1} currentAssemblyStep={39} projectIcon="🎨" />);
    expect(html).toContain('class="orientation-rotor orientation-flip"');
    expect(html).toContain("passo-37.png");
    expect(html).not.toContain("passo-38.png");
    expect(html).toContain("POSIÇÃO INICIAL");
    expect(html).toContain("OUTRO LADO DO CONJUNTO");
    expect(html).not.toContain("EIXO PARA BAIXO");
    expect(html).not.toContain("EIXO PARA CIMA");
    expect(html).toContain("orientation-replay");
  });
});
