import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { COLOR_PREPARATION_PARTS } from "../data/preparationParts";
import { getSteps, PROJECT_DATA } from "../data/projects";
import { groupPreparationParts } from "../domain/preparation";
import type { Mode } from "../domain/models";
import { GuideScreen } from "./GuideScreen";

const groups = groupPreparationParts(COLOR_PREPARATION_PARTS);

function renderGuide(mode: Mode, stepIndex: number, captionsVisible: boolean) {
  const preparation = mode < 3 && stepIndex === 1 ? {
    group: groups[0], groupIndex: 0, groupCount: groups.length,
    checkedUnitIds: new Set<string>(), onToggleUnit: () => {},
  } : undefined;
  return renderToStaticMarkup(
    <GuideScreen
      active hidden={false} project={PROJECT_DATA.color} mode={mode}
      steps={getSteps("color", mode)} stepIndex={stepIndex}
      preparation={preparation} canAdvance={!preparation}
      soundEnabled={false} captionsVisible={captionsVisible} rewardVersion={0}
      onBackToModes={() => {}} onPrevious={() => {}} onNext={() => {}}
      onToggleSound={() => {}} onToggleCaptions={() => {}}
    />,
  );
}

describe("legendas em todo o guia", () => {
  it.each([1, 2, 3] as const)("identifica o modo %i com um botão de retorno compacto", (mode) => {
    const html = renderGuide(mode, 0, true);
    const button = html.match(/<button[^>]*class="guide-modes-button"[\s\S]*?<\/button>/)?.[0];
    expect(button).toBeDefined();
    expect(button).toContain(`MODO ${mode}`);
    expect(button).toContain(`Voltar para a escolha dos modos. Modo ${mode} selecionado`);
    expect(button).toContain('class="navigation-arrow"');
    expect(button).not.toContain("🧩");
  });

  it.each([1, 2, 3] as const)("controla prévia, preparação e montagem no modo %i", (mode) => {
    for (const stepIndex of [0, 1, 2]) {
      const visible = renderGuide(mode, stepIndex, true);
      const hidden = renderGuide(mode, stepIndex, false);
      expect(visible).toContain('<h2 id="guide-step-caption">');
      expect(hidden).toContain('<h2 id="guide-step-caption" hidden="">');
      expect(visible).toContain('aria-label="OCULTAR LEGENDAS"');
      expect(hidden).toContain('aria-label="MOSTRAR LEGENDAS"');
      expect(hidden).toContain('class="step-badge"');
      expect(hidden).toContain('class="sound-button"');
      expect(hidden).toContain('class="nav-button next"');
      // Ocultar texto não oculta o modelo nem a checklist.
      const visualClass = mode < 3 && stepIndex === 1 ? "preparation-checklist" : "assembly-stage";
      expect(hidden).toContain(visualClass);
    }
  });

  it("apresenta os títulos de todos os passos em maiúsculas, com acentos preservados", () => {
    const html = renderGuide(1, 0, true);
    expect(html).toContain(">CONHEÇA A MONTAGEM PRONTA</h2>");
    for (const mode of [1, 2, 3] as const) {
      getSteps("color", mode).forEach((step, index) => {
        const expectedCaption = mode < 3 && index === 1 ? "VIGAS" : step.title.toLocaleUpperCase("pt-BR");
        expect(renderGuide(mode, index, true)).toContain(`>${expectedCaption}</h2>`);
      });
    }
  });

  it("associa o botão somente a regiões existentes no passo atual", () => {
    expect(renderGuide(1, 0, true)).toContain('aria-controls="guide-step-caption assembly-step-layout"');
    expect(renderGuide(1, 1, true)).toContain('aria-controls="guide-step-caption preparation-checklist"');
    expect(renderGuide(1, 1, false)).not.toContain('class="preparation-caption"');
  });
});
