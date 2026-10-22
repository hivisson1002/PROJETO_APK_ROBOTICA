import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getSteps } from "../data/projects";
import type { Step } from "../presentation/types";
import { StepThumbnail } from "./StepThumbnail";
import { StepTimeline } from "./StepTimeline";

function renderTimeline(steps: Step[], stepIndex: number, captionsVisible = true, disabled = false, active = true) {
  return renderToStaticMarkup(<StepTimeline
    steps={steps} stepIndex={stepIndex} projectIcon="🏗️" active={active} captionsVisible={captionsVisible}
    disabled={disabled} onSelectStep={() => {}}
  />);
}

describe("acompanhamento visual da montagem", () => {
  it("exibe as 55 miniaturas numeradas com apenas o passo atual destacado", () => {
    const steps = getSteps("color", 1);
    const html = renderTimeline(steps, 40);
    expect(html.match(/class="step-timeline-item"/g)).toHaveLength(55);
    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
    expect(html.match(/<button[^>]*aria-current="step"[^>]*>/)?.[0]).toContain('aria-label="IR PARA O PASSO 39:');
    expect([...html.matchAll(/class="step-timeline-number"[^>]*>(\d+)</g)].map((match) => Number(match[1])))
      .toEqual(Array.from({ length: 55 }, (_, index) => index + 1));
    expect(html).toContain('tabindex="0"');
    expect(html.match(/class="step-timeline-button"/g)).toHaveLength(55);
    expect(html).toContain('--timeline-visible-items:7');
    expect(html).not.toContain("<video");
    expect(html).not.toContain("orientation-rotor");
  });

  it("distingue anteriores, atual e seguintes sem declarar etapas puladas concluídas", () => {
    const html = renderTimeline(getSteps("color", 1), 40);
    expect(html.match(/data-step-state="past"/g)).toHaveLength(38);
    expect(html.match(/data-step-state="current"/g)).toHaveLength(1);
    expect(html.match(/data-step-state="upcoming"/g)).toHaveLength(16);
    expect(html).not.toContain("CONCLUÍDO");
    const button = html.match(/<button[^>]*class="step-timeline-button"[\s\S]*?<\/button>/)?.[0];
    expect(button).toContain('class="step-thumbnail"');
    expect(button).toContain('class="step-timeline-number"');
  });

  it.each([1, 20, 39, 55])("reforça discretamente a posição %i ao lado do contador, sem a seta decorativa", (number) => {
    const html = renderTimeline(getSteps("color", 1), number + 1);
    expect(html).toContain(`<progress class="step-timeline-progress" value="${number}" max="55"`);
    expect(html).toContain(`aria-valuetext="PASSO ${number} DE 55"`);
    expect(html).not.toContain("step-timeline-scroll-hint");
    expect(html).not.toContain("↔");
    expect(html.indexOf('<progress ')).toBeLessThan(html.indexOf('<ol '));
  });

  it("mantém todas as miniaturas acessíveis por botão, sem concluir o projeto ao mostrar a última", () => {
    const steps = getSteps("color", 1);
    const html = renderTimeline(steps, steps.length - 1);
    expect(html).toContain('aria-label="IR PARA O PASSO 55:');
    expect(html.match(/data-step-state="past"/g)).toHaveLength(54);
    expect(html.match(/aria-controls="assembly-step-layout"/g)).toHaveLength(55);
    expect(html).not.toContain("disabled");
  });

  it.each([
    [true, true], [false, false],
  ])("bloqueia os botões durante transição=%s ou guia inativo=%s", (disabled, active) => {
    const html = renderTimeline(getSteps("color", 1), 2, true, disabled, active);
    expect(html.match(/class="step-timeline-button"[^>]*disabled=""/g)).toHaveLength(55);
  });

  it("oculta a legenda pelo AA, mas mantém a numeração e a descrição acessível", () => {
    const steps = getSteps("color", 2);
    const visible = renderTimeline(steps, 2);
    const hidden = renderTimeline(steps, 2, false);
    expect(visible).toContain('<span>PASSO </span>');
    expect(hidden).toContain('<span hidden="">PASSO </span>');
    expect(hidden).toContain('Acompanhamento da montagem. Passo 1 de 29');
    expect(hidden.match(/class="step-timeline-number"/g)).toHaveLength(29);
    expect(hidden).toContain('class="step-timeline-progress" value="1" max="29"');
  });

  it("não cria acompanhamento numerado para prévia ou preparação", () => {
    const steps = getSteps("color", 1);
    expect(renderTimeline(steps, 0)).toBe("");
    expect(renderTimeline(steps, 1)).toBe("");
  });

  it("reutiliza o desenho demonstrativo sem repetir identificadores de SVG", () => {
    const html = renderTimeline(getSteps("excavator", 1), 2);
    expect(html.match(/class="step-timeline-item"/g)).toHaveLength(6);
    expect(html).toContain("<svg");
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const [, id] of html.matchAll(/url\(#([^)]+)\)/g)) expect(ids).toContain(id);
    expect(html).not.toContain('class="target-ring"');
  });
});

describe("imagem da miniatura", () => {
  it("mantém a imagem de encaixe e as duas setas quando o giro não tem um passo separado", () => {
    const step = getSteps("color", 3).find((item) => item.orientationChanged)!;
    const html = renderToStaticMarkup(<StepThumbnail step={step} projectIcon="🎨" />);
    expect(html).toContain(`src="${step.image}"`);
    expect(html).toContain('class="step-thumbnail-turn"');
    expect(html.match(/<path /g)).toHaveLength(2);
    expect(html).not.toContain("is-mirrored");
  });
  it("reutiliza a imagem original com carregamento adiado, sem números minúsculos sobre os furos", () => {
    const step = getSteps("color", 1)[2];
    const html = renderToStaticMarkup(<StepThumbnail step={step} projectIcon="🎨" />);
    expect(html).toContain(step.image!);
    expect(html).toContain('loading="lazy"');
    expect(html).not.toContain("beam-hole-number");
  });

  it("preserva um recorte do desenho sem repetir as legendas da área principal", () => {
    const step: Step = {
      title: "ENCAIXE", text: "", parts: [], image: "/encaixe.png",
      imageGuide: { width: 1000, height: 800, crop: [20, 30, 200, 100], holeMarkers: [{ x: 30, y: 40, number: 1 }] },
    };
    const html = renderToStaticMarkup(<StepThumbnail step={step} projectIcon="🎨" />);
    expect(html).toContain('viewBox="20 30 200 100"');
    expect(html).toContain('href="/encaixe.png"');
    expect(html).not.toContain("beam-hole-number");
  });

  it("representa a orientação final do giro horizontal com uma imagem estática espelhada", () => {
    const step = getSteps("color", 1).find((item) => item.orientationDemo?.rotation === "flip")!;
    const html = renderToStaticMarkup(<StepThumbnail step={step} projectIcon="🎨" />);
    expect(html).toContain('class="step-thumbnail-image is-mirrored"');
    expect(html).toContain(step.orientationDemo!.after);
    expect(html).toContain('class="step-thumbnail-turn"');
    expect(html).not.toContain("orientation-demo");
  });
});
