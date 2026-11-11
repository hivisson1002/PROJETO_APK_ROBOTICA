import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { COLOR_PREPARATION_PARTS } from "../data/preparationParts";
import { getSteps, PROJECT_DATA } from "../data/projects";
import { getGroupUnitIds, groupPreparationParts } from "../domain/preparation";
import type { Mode } from "../domain/models";
import type { StepTransitionPhase } from "../presentation/stepTransition";
import type { GuideNavigationMode } from "../presentation/stepSwipe";
import { GuideScreen } from "./GuideScreen";

const groups = groupPreparationParts(COLOR_PREPARATION_PARTS);

function renderGuide(mode: Mode, stepIndex: number, captionsVisible: boolean, stepTransitionPhase: StepTransitionPhase = "idle", rewardVersion = 0, navigationMode: GuideNavigationMode = "buttons", groupIndex = 0, checkedUnitIds = new Set<string>(), interactionBlocked = false) {
  const preparation = mode < 3 && stepIndex === 1 ? {
    group: groups[groupIndex], groupIndex, groupCount: groups.length,
    checkedUnitIds, onToggleUnit: () => {},
  } : undefined;
  return renderToStaticMarkup(
    <GuideScreen
      active hidden={false} project={PROJECT_DATA.color} mode={mode}
      steps={getSteps("color", mode)} stepIndex={stepIndex}
      preparation={preparation} canAdvance={!preparation}
      soundEnabled={false} captionsVisible={captionsVisible} rewardVersion={rewardVersion}
      stepTransitionPhase={stepTransitionPhase}
      interactionBlocked={interactionBlocked}
      navigationMode={navigationMode} onToggleNavigation={() => {}}
      onBackToModes={() => {}} onPrevious={() => {}} onNext={() => {}}
      onSelectStep={() => {}} onStartAssembly={() => {}}
      onToggleSound={() => {}} onToggleCaptions={() => {}}
    />,
  );
}

describe("primeiro passo ao fundo do aviso de início", () => {
  it.each([1, 2, 3] as const)("mantém o passo 1 visível, sem interação ou dica de pinça antecipada, no modo %i", (mode) => {
    const first = getSteps("color", mode).findIndex((step) => !step.isPreview && !step.isPreparation);
    const html = renderGuide(mode, first, true, "idle", 0, "gestures", 0, new Set(), true);
    const section = html.match(/<section[^>]*data-screen="guide"[^>]*>/)?.[0];
    expect(section).toContain('inert=""');
    expect(section).toContain('aria-hidden="true"');
    expect(section).not.toMatch(/\shidden=/);
    expect(html).toContain("PASSO 1");
    expect(html).toContain("assembly-step-layout");
    expect(html).toContain('class="assembly-zoom"');
    expect(html).toContain('tabindex="-1"');
    expect(html).not.toContain('class="assembly-zoom-hint"');
    expect(html).not.toContain('class="preparation-checklist"');
    expect(html).not.toContain('class="guide-feedback"');
  });
});

describe("atalho para começar a montagem", () => {
  it.each([1, 2, 3] as const)("oferece PASSO A PASSO na prévia, sem PRÉ-PASSO, no modo %i", (mode) => {
    for (const captions of [true, false]) {
      const html = renderGuide(mode, 0, captions);
      expect(html).toContain('aria-label="Passo a passo: começar montagem"');
      expect(html).toContain("PASSO A PASSO");
      expect(html).not.toContain("PRÉ-PASSO");
      expect(html).not.toContain('class="step-badge"');
      expect(html).toContain("preview-stage");
      expect(html).not.toContain('class="preparation-checklist"');
    }
  });

  it.each([1, 2] as const)("oferece o atalho em todos os grupos do modo %i, independentemente das marcações e legendas", (mode) => {
    groups.forEach((group, groupIndex) => {
      const unitIds = getGroupUnitIds(group);
      for (const checked of [[], unitIds.slice(0, 1), unitIds]) {
        for (const captions of [true, false]) {
          const html = renderGuide(mode, 1, captions, "idle", 0, "buttons", groupIndex, new Set(checked));
          const topbar = html.match(/<div class="instruction-topbar assembly-shortcut-topbar">[\s\S]*?<\/button>/)?.[0];
          expect(topbar).toContain(`GRUPO ${groupIndex + 1} DE ${groups.length}`);
          expect(topbar).toContain('aria-label="Passo a passo: começar montagem"');
          expect(topbar).toContain("PASSO A PASSO");
          expect(topbar).toContain('<span aria-hidden="true">▶</span>');
          expect(topbar).not.toContain('disabled=""');
          expect(html.match(/aria-label="Passo a passo: começar montagem"/g)).toHaveLength(1);
        }
      }
    });
  });

  it("protege o atalho durante a transição e o limita à prévia e preparação", () => {
    for (const phase of ["leaving", "feedback", "entering"] as const) {
      expect(renderGuide(1, 1, true, phase))
        .toMatch(/aria-label="Passo a passo: começar montagem" disabled=""/);
    }
    for (const mode of [1, 2, 3] as const) {
      for (const index of [2]) {
        expect(renderGuide(mode, index, true)).not.toContain('aria-label="Passo a passo: começar montagem"');
      }
    }
    expect(renderGuide(3, 1, true)).not.toContain('aria-label="Passo a passo: começar montagem"');
  });
});

describe("escolha entre botões e gestos", () => {
  it.each([1, 2, 3] as const)("mantém os botões como padrão no modo %i", (mode) => {
    const html = renderGuide(mode, 2, true);
    expect(html).toContain('data-navigation-mode="buttons"');
    const toggle = html.match(/<button[^>]*class="navigation-mode-button"[\s\S]*?<\/button>/)?.[0];
    expect(toggle).toContain('aria-pressed="false"');
    expect(toggle).toContain("ATIVAR GESTOS");
    expect(toggle).toContain('class="swipe-gesture-icon"');
    expect(toggle).not.toContain(">BOTÕES</button>");
    expect(html.indexOf('class="navigation-mode-button"')).toBeGreaterThan(html.indexOf('class="guide-controls"'));
    expect(html.match(/<footer[\s\S]*?<\/footer>/)?.[0]).toContain('class="navigation-arrow"');
    expect(html).not.toContain('id="guide-swipe-instructions"');
  });

  it.each([1, 2, 3] as const)("oferece símbolos discretos sem retirar navegação, miniaturas ou zoom no modo %i", (mode) => {
    const html = renderGuide(mode, 2, false, "idle", 0, "gestures");
    expect(html).toContain('data-navigation-mode="gestures"');
    const toggle = html.match(/<button[^>]*class="navigation-mode-button"[\s\S]*?<\/button>/)?.[0];
    expect(toggle).toContain('aria-pressed="true"');
    expect(toggle).toContain("USAR SOMENTE BOTÕES");
    expect(toggle).toContain('class="swipe-gesture-icon"');
    expect(toggle).not.toContain(">GESTOS</button>");
    const footer = html.match(/<footer[\s\S]*?<\/footer>/)?.[0];
    expect(footer).not.toContain('class="navigation-arrow"');
    expect(footer?.match(/class="step-navigation-symbol"/g)).toHaveLength(2);
    expect(html).toContain('id="guide-swipe-instructions"');
    expect(html).toContain('aria-describedby="guide-swipe-instructions"');
    expect(html).toContain("PARA A ESQUERDA PARA AVANÇAR OU PARA A DIREITA PARA VOLTAR");
    expect(html).toContain('class="nav-button previous"');
    expect(html).toContain('class="nav-button next"');
    expect(html).toContain('class="step-timeline"');
    expect(html).toContain('class="assembly-zoom"');
  });

  it("usa o símbolo de confirmação ao concluir e não mostra a dica antes de ativar o controle", () => {
    const last = getSteps("color", 1).length - 1;
    const html = renderGuide(1, last, true, "idle", 0, "gestures");
    const next = html.match(/<button[^>]*class="nav-button next"[\s\S]*?<\/button>/)?.[0];
    expect(next).toContain('aria-label="Concluir montagem"');
    expect(next).toContain('d="M9 18L15 24L28 11"');
    expect(html).not.toContain('class="swipe-gesture-hint"');
  });

  it("mantém a preparação e o tempo de troca no modo por gestos", () => {
    const preparation = renderGuide(1, 1, true, "idle", 0, "gestures");
    expect(preparation).toContain("GRUPO 1 DE 4");
    expect(preparation).toContain('class="preparation-checklist"');
    for (const phase of ["leaving", "feedback", "entering"] as const) {
      const html = renderGuide(1, 2, true, phase, 0, "gestures");
      expect(html).toContain('<div class="guide-content" inert=""');
      expect(html).toContain('--step-fade-out:280ms;--step-feedback-duration:280ms;--step-fade-in:360ms');
      expect(html.match(/class="step-timeline-button"[^>]*disabled=""/g)).toHaveLength(55);
    }
  });
});

describe("legendas em todo o guia", () => {
  it.each([1, 2, 3] as const)("libera a faixa do título somente na montagem sem legendas, preservando PASSO no modo %i", (mode) => {
    const steps = getSteps("color", mode);
    steps.forEach((step, index) => {
      const visible = renderGuide(mode, index, true);
      const hidden = renderGuide(mode, index, false);
      expect(visible).not.toContain(" captions-hidden");
      if (step.isPreview || step.isPreparation) {
        expect(hidden).not.toContain(" captions-hidden");
      } else {
        expect(hidden).toContain(" captions-hidden");
        expect(hidden).toMatch(/class="step-badge">PASSO \d+<\/div>/);
        expect(hidden).toContain('id="assembly-step-layout"');
      }
    });
  });

  it.each([1, 2, 3] as const)("identifica o modo %i com um botão de retorno compacto", (mode) => {
    const html = renderGuide(mode, 0, true);
    const button = html.match(/<button[^>]*class="guide-modes-button"[\s\S]*?<\/button>/)?.[0];
    expect(button).toBeDefined();
    expect(button).toContain(`<span>MODO ${mode}</span>`);
    expect(button).toContain(`Voltar para a escolha dos modos. Modo ${mode} selecionado`);
    expect(button).toContain('class="mode-return-icon"');
    expect(button).not.toContain('class="mode-cards-icon"');
    expect(button).not.toContain('class="navigation-arrow"');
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
      if (getSteps("color", mode)[stepIndex].isPreview) expect(hidden).not.toContain('class="step-badge"');
      else expect(hidden).toContain('class="step-badge"');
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

describe("apresentação durante a troca de passos", () => {
  it.each(["leaving", "feedback", "entering"] as const)("protege o conteúdo e a navegação na fase %s", (phase) => {
    const html = renderGuide(1, 2, true, phase);
    expect(html).toContain(`data-step-transition="${phase}"`);
    expect(html).toContain('--step-fade-out:280ms;--step-feedback-duration:280ms;--step-fade-in:360ms');
    expect(html).toContain('<div class="guide-content" inert="">');
    expect(html).toContain('aria-live="polite" aria-busy="true"');
    for (const direction of ["previous", "next"]) {
      const button = html.match(new RegExp(`<button[^>]*class="nav-button ${direction}"[^>]*>`))?.[0];
      expect(button).toContain('disabled=""');
    }
    expect(html.match(/class="step-timeline-button"[^>]*disabled=""/g)).toHaveLength(55);
    // O som e as legendas continuam acessíveis, fora da região esmaecida.
    expect(html.match(/<button[^>]*class="sound-button"[^>]*>/)?.[0]).not.toContain("disabled");
    expect(html.match(/<button[^>]*class="captions-button"[^>]*>/)?.[0]).not.toContain("disabled");
    expect(html).not.toContain('class="guide-feedback"');
  });

  it("libera o conteúdo e a navegação quando o passo está pronto", () => {
    const html = renderGuide(1, 2, true);
    expect(html).toContain('data-step-transition="idle"');
    expect(html).toContain('aria-live="polite" aria-busy="false"');
    expect(html.match(/<section[^>]*data-screen="guide"[^>]*>/)?.[0]).not.toContain('inert=""');
    expect(html).toContain('<div class="guide-content">');
    expect(html.match(/<button[^>]*class="nav-button next"[^>]*>/)?.[0]).not.toContain("disabled");
  });
});

describe("reforço durante a saída do passo atual", () => {
  it.each([1, 2, 3] as const)("mostra a estrela sobre o passo atual no modo %i, mesmo com as legendas desativadas", (mode) => {
    for (const captionsVisible of [true, false]) {
      const html = renderGuide(mode, 2, captionsVisible, "feedback", 1);
      const header = html.match(/<header class="guide-header">[\s\S]*?<\/header>/)?.[0];
      const content = html.match(/<div class="guide-content"[\s\S]*?<footer /)?.[0];
      expect(header).not.toContain("⭐");
      expect(html).toContain('class="guide-feedback" role="status"');
      expect(html).toContain('class="reward show" aria-hidden="true"');
      expect(html).toContain("PASSO CONCLUÍDO");
      expect(html.match(/class="guide-feedback"/g)).toHaveLength(1);
      expect(content).toBeDefined();
      expect(content).not.toContain('class="reward');
      expect(html.indexOf('class="guide-feedback"')).toBeGreaterThan(html.indexOf('</footer>'));
    }
  });

  it.each(["idle", "leaving", "entering"] as const)("não mantém a estrela na fase %s, mesmo depois de uma conclusão", (phase) => {
    expect(renderGuide(1, 3, true, phase, 2)).not.toContain('class="guide-feedback"');
    expect(renderGuide(1, 3, true, phase, 2)).not.toContain("⭐");
  });

  it("preserva o reforço do checklist, sem reservar espaço extra nem criar outra etapa", () => {
    const waiting = renderGuide(1, 1, true);
    const rewarded = renderGuide(1, 1, true, "feedback", 2);
    expect(waiting).not.toContain("reward-slot");
    expect(waiting).not.toContain('class="guide-feedback"');
    expect(rewarded).toContain('class="guide-feedback"');
    expect(rewarded).toContain("GRUPO CONCLUÍDO");
    expect(rewarded).toContain("GRUPO 1 DE 4");
    expect(rewarded).toContain('class="preparation-checklist"');
  });
});

describe("miniaturas com reforço discreto de progresso", () => {
  it.each([1, 2, 3] as const)("acompanha a montagem do Modo %i com uma única linha de progresso", (mode) => {
    const html = renderGuide(mode, 2, true);
    expect(html).toContain('class="step-timeline"');
    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
    expect(html.match(/<progress /g)).toHaveLength(1);
    expect(html).toContain('class="step-timeline-progress"');
    expect(html).not.toContain('class="progress-track"');
  });

  it.each([1, 2] as const)("mantém prévia e checklist separadas das miniaturas no modo %i", (mode) => {
    expect(renderGuide(mode, 0, true)).not.toContain('class="step-timeline"');
    expect(renderGuide(mode, 0, true)).toContain('class="guide-intro-status"');
    expect(renderGuide(mode, 1, true)).not.toContain('class="step-timeline"');
    expect(renderGuide(mode, 1, true)).toContain('class="preparation-checklist"');
  });
});
