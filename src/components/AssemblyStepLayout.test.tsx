import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getSteps } from "../data/catalogo";
import type { Mode } from "../domain/models";
import type { IllustratedPart, Step } from "../presentation/types";
import { AssemblyStepLayout } from "./AssemblyStepLayout";

const examplePart: IllustratedPart = {
  id: "viga-de-teste",
  name: "VIGA DE TESTE",
  quantity: 1,
  sizeLabel: "9 FUROS",
  image: { src: "/viga.webp", width: 100, height: 50 },
};

const exampleStep: Step = {
  title: "ENCAIXE A VIGA",
  text: "ENCAIXE COMO NA IMAGEM.",
  requiredParts: [examplePart],
  image: "/encaixe.png",
  imageAlt: "ENCAIXE DESTE PASSO",
};

function renderLayout(step: Step, captionsVisible = true, mode: Mode = 1) {
  return renderToStaticMarkup(<AssemblyStepLayout
    step={step} currentAssemblyStep={1} mode={mode} captionsVisible={captionsVisible}
  />);
}

describe("divisão entre peças e encaixe", () => {
  it.each([1, 2, 3] as const)("mostra a referência do passo 20 somente nos passos 21 e 22 do Modo 1, ao usar o modo %i", (mode) => {
    const steps = getSteps("color", mode).filter((step) => !step.isPreview && !step.isPreparation);
    const withContext: number[] = [];
    steps.forEach((step, index) => {
      for (const captionsVisible of [true, false]) {
        const html = renderToStaticMarkup(<AssemblyStepLayout step={step} currentAssemblyStep={index + 1}
          mode={mode} captionsVisible={captionsVisible} />);
        const context = html.match(/<figure class="assembly-context-preview">[\s\S]*?<\/figure>/)?.[0];
        if (mode === 1 && [21, 22].includes(index + 1)) {
          expect(context).toContain(`src="${steps[19].image}"`);
          expect(context).toContain(captionsVisible ? "<figcaption>DEIXE AO LADO" : '<figcaption hidden="">DEIXE AO LADO');
          expect(html).toContain(`src="${step.image}"`);
          expect(html.match(/class="assembly-zoom"/g)).toHaveLength(1);
          if (captionsVisible) withContext.push(index + 1);
        } else expect(context).toBeUndefined();
      }
    });
    expect(withContext).toEqual(mode === 1 ? [21, 22] : []);
  });

  it("mostra peças e tamanho à esquerda, antes do resultado do mesmo passo", () => {
    const html = renderLayout(exampleStep);
    expect(html).toContain('class="assembly-step-layout has-parts"');
    expect(html).toContain('class="parts-panel"');
    expect(html).toContain('class="assembly-result"');
    expect(html).toContain('src="/viga.webp"');
    expect(html).toContain('>9 FUROS</p>');
    expect(html).toContain('src="/encaixe.png"');
    expect(html).toContain('aria-label="ENCAIXE DESTE PASSO"');
    expect(html.indexOf('class="parts-panel"')).toBeLessThan(html.indexOf('class="assembly-result"'));
    expect(html.match(/class="assembly-stage/g)).toHaveLength(1);
    expect(html.match(/class="assembly-zoom"/g)).toHaveLength(1);
    expect(html.indexOf('class="parts-panel"')).toBeLessThan(html.indexOf('class="assembly-zoom"'));
  });

  it("oculta os títulos dos painéis, mas mantém as imagens e os nomes acessíveis", () => {
    const html = renderLayout(exampleStep, false);
    expect(html).toContain('<h3 class="assembly-panel-title" hidden="">PEÇAS</h3>');
    expect(html).toContain('<h3 class="assembly-panel-title" hidden="">ENCAIXE</h3>');
    expect(html).toContain('aria-label="PEÇAS NECESSÁRIAS PARA ESTE PASSO"');
    expect(html).toContain('src="/viga.webp"');
    expect(html).toContain('src="/encaixe.png"');
  });

  it("aproveita a largura inteira quando a etapa não pede peças", () => {
    const html = renderLayout({ ...exampleStep, requiredParts: undefined });
    expect(html).not.toContain('has-parts');
    expect(html).not.toContain('class="parts-panel"');
    expect(html).not.toContain('class="assembly-result"');
    expect(html).toContain('src="/encaixe.png"');
  });

  it("restaura o giro do Modo 1 com controle de legendas e visibilidade", () => {
    const step = getSteps("color", 1).find((item) => item.orientationDemo)!;
    const html = renderLayout(step, false);
    expect(html).toContain('class="orientation-demo"');
    expect(html).toContain('class="orientation-captions" hidden=""');
    expect(html).not.toContain('class="parts-panel"');
    const inactive = renderToStaticMarkup(<AssemblyStepLayout step={step} currentAssemblyStep={18}
      mode={1} captionsVisible active={false} />);
    expect(inactive).not.toContain("orientation-demo");
  });

  it.each(["isPreview", "isPreparation"] as const)("não divide a etapa introdutória %s", (flag) => {
    const html = renderLayout({ ...exampleStep, [flag]: true });
    expect(html).not.toContain('has-parts');
    expect(html).not.toContain('class="parts-panel"');
    expect(html).toContain('src="/encaixe.png"');
    expect(html).not.toContain('class="assembly-zoom-hint"');
  });

  it.each([1, 2, 3] as const)("oferece a dica inicial e repete somente nos passos escolhidos do Modo 1, ao usar o modo %i", (mode) => {
    const steps = getSteps("color", mode).filter((step) => !step.isPreview && !step.isPreparation);
    const renderStep = (index: number) => renderToStaticMarkup(<AssemblyStepLayout
      step={steps[index]} currentAssemblyStep={index + 1} mode={mode} captionsVisible active />);
    const hintSteps = steps.flatMap((_, index) =>
      renderStep(index).includes('class="assembly-zoom-hint"') ? [index + 1] : []);
    expect(hintSteps).toEqual(mode === 1 ? [1, 40, 42, 49, 54] : [1]);
  });

  it("mostra a referência de tamanho dos eixos da biblioteca", () => {
    const step = getSteps("color", 1).find((item) => item.requiredParts?.some((part) => part.axleSizeComparison))!;
    const html = renderLayout(step);
    expect(html).toContain('has-parts');
    expect(html).toContain('aria-label="TAMANHO DOS EIXOS NECESSÁRIOS"');
    expect(html).toContain('class="axle-size-diagram"');
  });

  it("mostra uma imagem para cada unidade da peça solicitada", () => {
    const html = renderLayout({
      ...exampleStep, requiredParts: [{ ...examplePart, quantity: 3 }],
    });
    expect(html).toContain('has-parts');
    expect(html).toContain('aria-label="VIGA DE TESTE, 9 FUROS, quantidade: 3"');
    expect(html.match(/<img[^>]+src="\/viga\.webp"/g)).toHaveLength(3);
  });

  it.each([1, 2, 3] as const)("aplica a mesma divisão aos passos de montagem do modo %i", (mode) => {
    const step = getSteps("color", mode).find((item) => !item.isPreview && !item.isPreparation)!;
    const html = renderLayout(step, true, mode);
    expect(html).toContain('has-parts');
    expect(html).toContain('>PEÇAS</h3>');
    expect(html).toContain('>ENCAIXE</h3>');
    expect(html).toContain(step.image!.split("?")[0]);
    expect(html).not.toContain("pre-passo-montagem-pronta.png");
  });
});
