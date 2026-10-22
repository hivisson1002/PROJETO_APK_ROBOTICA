import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { COLOR_UPDATED_ASSEMBLY_STEPS } from "../data/colorUpdatedSteps";
import { getSteps } from "../data/projects";
import { AssemblyStage } from "./AssemblyStage";

describe("mídia do encaixe", () => {
  it.each([[3, 4], [3, 10]] as const)("preserva o giro estático na imagem real do modo %i, índice %i", (mode, index) => {
    const step = getSteps("color", mode).filter((step) => !step.isPreview && !step.isPreparation)[index];
    const html = renderToStaticMarkup(<AssemblyStage step={step} mode={mode} currentAssemblyStep={index + 1} projectIcon="🎨" />);
    expect(html).toContain(`src="${step.image}"`);
    expect(html).toContain('class="assembly-turn-arrows"');
    expect(html).toContain("MUDANÇA DE ORIENTAÇÃO");
    expect(html.match(/<path /g)).toHaveLength(2);
    expect(html).not.toContain("orientation-indicator");
    expect(html).not.toContain("is-mirrored");
    expect(html).not.toContain("orientacao-depois.png");
  });
  it.each([9, 19])("anima o giro do Modo 2 e mantém a imagem de encaixe como resultado, índice %i", (index) => {
    const step = getSteps("color", 2)[index + 2];
    const html = renderToStaticMarkup(<AssemblyStage step={step} mode={2} currentAssemblyStep={index + 1} projectIcon="🎨" />);
    expect(html).toContain('class="orientation-rotor');
    expect(html).toContain('orientation-demo-sequence has-result');
    expect(html).toContain('class="orientation-demo-result"');
    expect(html).toContain(`src="${step.image}"`);
    expect(html).toContain(`src="${step.orientationTransition!.before}"`);
    expect(html).toContain(`src="${step.orientationTransition!.after}"`);
    expect(html).toContain('class="orientation-replay"');
    expect(html.match(/<img /g)).toHaveLength(3);
    expect(html).not.toContain('class="assembly-turn-arrows"');
  });

  it("restaura a animação original do Modo 1 sem adicionar uma imagem de encaixe", () => {
    const step = COLOR_UPDATED_ASSEMBLY_STEPS.find((item) => item.orientationDemo)!;
    const html = renderToStaticMarkup(<AssemblyStage step={step} mode={1} currentAssemblyStep={18} projectIcon="🎨" />);
    expect(html).not.toContain("<video");
    expect(html).toContain("passo-18.png");
    expect(html).toContain("orientacao-depois.png");
    expect(html).toContain('class="orientation-rotor"');
    expect(html).toContain('class="orientation-image-before"');
    expect(html).toContain('class="orientation-image-after"');
    expect(html).toContain('class="orientation-replay"');
    expect(html.match(/<img /g)).toHaveLength(2);
    expect(html).not.toContain("orientation-indicator");
    expect(html).not.toContain("orientation-demo-result");
    expect(html).toContain('role="group"');
  });

  it("desmonta a sequência quando o guia não está ativo", () => {
    const step = COLOR_UPDATED_ASSEMBLY_STEPS.find((item) => item.orientationDemo)!;
    const html = renderToStaticMarkup(<AssemblyStage step={step} mode={1} currentAssemblyStep={18} projectIcon="🎨" active={false} />);
    expect(html).not.toContain("orientation-demo");
    expect(html).not.toContain("<img");
  });

  it("oculta as legendas do giro pelo AA sem remover as imagens ou a repetição", () => {
    const step = COLOR_UPDATED_ASSEMBLY_STEPS.find((item) => item.orientationDemo)!;
    const html = renderToStaticMarkup(<AssemblyStage step={step} mode={1} currentAssemblyStep={17} projectIcon="🎨" captionsVisible={false} />);
    expect(html).toContain(`alt="${step.orientationDemo!.afterAlt}"`);
    expect(html.match(/<img /g)).toHaveLength(2);
    expect(html).toContain('class="orientation-captions" hidden=""');
    expect(html).toContain("orientation-replay");
  });

  it("aguarda as duas vistas antes de iniciar o giro e habilitar a repetição", () => {
    const step = COLOR_UPDATED_ASSEMBLY_STEPS.find((item) => item.orientationDemo)!;
    const html = renderToStaticMarkup(<AssemblyStage step={step} mode={1} currentAssemblyStep={18} projectIcon="🎨" />);
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain("is-loading");
    expect(html).toContain('class="orientation-replay"');
    expect(html).toContain('disabled=""');
  });

  it("sobrepõe a numeração sem alterar a imagem da montagem", () => {
    const html = renderToStaticMarkup(<AssemblyStage step={COLOR_UPDATED_ASSEMBLY_STEPS[0]} mode={1} currentAssemblyStep={1} projectIcon="🎨" />);
    expect(html).toContain("passo-01.png");
    expect(html.match(/class="beam-hole-number"/g)).toHaveLength(9);
  });

  it("restaura também o giro horizontal do Modo 1", () => {
    const step = COLOR_UPDATED_ASSEMBLY_STEPS.find((item) => item.orientationDemo?.rotation === "flip")!;
    const html = renderToStaticMarkup(<AssemblyStage step={step} mode={1} currentAssemblyStep={39} projectIcon="🎨" />);
    expect(html).toContain('class="orientation-rotor orientation-flip"');
    expect(html).toContain("passo-37.png");
    expect(html).not.toContain("passo-38.png");
    expect(html).toContain(step.orientationDemo!.afterAlt);
    expect(html).not.toContain("EIXO PARA BAIXO");
    expect(html).not.toContain("EIXO PARA CIMA");
    expect(html).toContain("orientation-replay");
    expect(html).toContain("OUTRO LADO DO CONJUNTO");
  });

  it("não anima o Modo 3 mesmo ao receber uma referência de giro completo", () => {
    const step = COLOR_UPDATED_ASSEMBLY_STEPS.find((item) => item.orientationDemo?.rotation === "flip")!;
    const html = renderToStaticMarkup(<AssemblyStage step={step} mode={3} currentAssemblyStep={1} projectIcon="🎨" />);
    expect(html).toContain('class="orientation-image-final is-mirrored"');
    expect(html).toContain('class="orientation-turn-arrows"');
    expect(html).not.toContain("orientation-demo");
    expect(html).not.toContain("orientation-replay");
  });
});
