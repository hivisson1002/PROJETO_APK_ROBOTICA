import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getSteps } from "../data/projects";
import type { Mode } from "../domain/models";
import type { Step } from "../presentation/types";
import { AssemblyStepLayout } from "./AssemblyStepLayout";

const exampleStep: Step = {
  title: "ENCAIXE A VIGA",
  text: "ENCAIXE COMO NA IMAGEM.",
  parts: [],
  partsImage: "/pecas.png",
  sizeImage: "/tamanho.png",
  image: "/encaixe.png",
  imageAlt: "ENCAIXE DESTE PASSO",
};

function renderLayout(step: Step, captionsVisible = true, mode: Mode = 1) {
  return renderToStaticMarkup(<AssemblyStepLayout
    step={step} currentAssemblyStep={1} mode={mode} projectIcon="🎨" captionsVisible={captionsVisible}
  />);
}

describe("divisão entre peças e encaixe", () => {
  it.each([1, 2, 3] as const)("mostra a referência do passo 20 somente nos passos 21 e 22 do Modo 1, ao usar o modo %i", (mode) => {
    const steps = getSteps("color", mode).filter((step) => !step.isPreview && !step.isPreparation);
    const withContext: number[] = [];
    steps.forEach((step, index) => {
      for (const captionsVisible of [true, false]) {
        const html = renderToStaticMarkup(<AssemblyStepLayout step={step} currentAssemblyStep={index + 1}
          mode={mode} projectIcon="" captionsVisible={captionsVisible} />);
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
    expect(html).toContain('src="/pecas.png"');
    expect(html).toContain('src="/tamanho.png"');
    expect(html).toContain('src="/encaixe.png"');
    expect(html).toContain('aria-label="ENCAIXE DESTE PASSO"');
    expect(html.indexOf('src="/pecas.png"')).toBeLessThan(html.indexOf('src="/tamanho.png"'));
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
    expect(html).toContain('src="/pecas.png"');
    expect(html).toContain('src="/encaixe.png"');
  });

  it("aproveita a largura inteira quando não há peças ou referência de tamanho", () => {
    const html = renderLayout({ ...exampleStep, partsImage: undefined, sizeImage: undefined });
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
      mode={1} projectIcon="🎨" captionsVisible active={false} />);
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
    for (const project of ["color", "excavator"] as const) {
      const steps = getSteps(project, mode).filter((step) => !step.isPreview && !step.isPreparation);
      const renderStep = (index: number) => renderToStaticMarkup(<AssemblyStepLayout
        step={steps[index]} currentAssemblyStep={index + 1} mode={mode} projectIcon="" captionsVisible active />);
      const hintSteps = steps.flatMap((_, index) =>
        renderStep(index).includes('class="assembly-zoom-hint"') ? [index + 1] : []);
      expect(hintSteps).toEqual(project === "color" && mode === 1 ? [1, 40, 42, 49, 54] : [1]);
    }
  });

  it("aceita uma etapa com somente referência de tamanho", () => {
    const html = renderLayout({ ...exampleStep, partsImage: undefined });
    expect(html).toContain('has-parts');
    expect(html).toContain('src="/tamanho.png"');
    expect(html).not.toContain('src="/pecas.png"');
  });

  it("preserva as quantidades das peças ilustradas quando não há foto", () => {
    const html = renderLayout({
      ...exampleStep, partsImage: undefined, sizeImage: undefined,
      parts: [["3 PINOS AZUIS", "#176dcc", true]],
    });
    expect(html).toContain('has-parts');
    expect(html).toContain('aria-label="3 PINOS AZUIS"');
    expect(html).toContain('3×');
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
