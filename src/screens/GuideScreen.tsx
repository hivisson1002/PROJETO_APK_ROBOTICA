import { useState, type CSSProperties } from "react";
import { AssemblyStepLayout } from "../components/AssemblyStepLayout";
import { NavigationArrow } from "../components/NavigationArrow";
import { PreparationChecklist } from "../components/PreparationChecklist";
import { StepTimeline } from "../components/StepTimeline";
import { SwipeGestureIcon } from "../components/SwipeGestureIcon";
import { SwipeGestureHint } from "../components/SwipeGestureHint";
import { StepNavigationSymbol } from "../components/StepNavigationSymbol";
import { MODE_DETAILS } from "../domain/modes";
import { useStepSwipe } from "../hooks/useStepSwipe";
import type { GuideNavigationMode } from "../presentation/stepSwipe";
import { isPreparationGroupComplete } from "../domain/preparation";
import { calculateStepProgress } from "../domain/progress";
import type { Mode } from "../domain/models";
import { STEP_TRANSITION_TIMING, type StepTransitionPhase } from "../presentation/stepTransition";
import type {
  PreparationChecklistModel,
  Project,
  ScreenVisibilityProps,
  Step,
} from "../presentation/types";

type GuideScreenProps = ScreenVisibilityProps & {
  project: Project;
  mode: Mode;
  stepIndex: number;
  steps: Step[];
  preparation?: PreparationChecklistModel;
  canAdvance: boolean;
  soundEnabled: boolean;
  captionsVisible: boolean;
  rewardVersion: number;
  stepTransitionPhase?: StepTransitionPhase;
  navigationMode?: GuideNavigationMode;
  onToggleNavigation?: () => void;
  onBackToModes: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSelectStep: (stepIndex: number) => void;
  onToggleSound: () => void;
  onToggleCaptions: () => void;
};

export function GuideScreen({
  active,
  hidden,
  project,
  mode,
  stepIndex,
  steps,
  preparation,
  canAdvance,
  soundEnabled,
  captionsVisible,
  rewardVersion,
  stepTransitionPhase = "idle",
  navigationMode = "buttons",
  onToggleNavigation,
  onBackToModes,
  onPrevious,
  onNext,
  onSelectStep,
  onToggleSound,
  onToggleCaptions,
}: GuideScreenProps) {
  const [gestureHintVisible, setGestureHintVisible] = useState(false);
  const isTransitioning = stepTransitionPhase !== "idle";
  const step = steps[stepIndex];
  const {
    isPreview,
    isPreparation,
    currentAssemblyStep,
    isLastStep,
    progressText,
  } = calculateStepProgress(steps, stepIndex);
  const showPreparation = Boolean(isPreparation && mode < 3 && preparation);
  const caption = showPreparation ? preparation?.group[0]?.family ?? "" : step.title;
  const toggleCaptionsLabel = captionsVisible ? "OCULTAR LEGENDAS" : "MOSTRAR LEGENDAS";
  const isLastGroup = preparation ? preparation.groupIndex === preparation.groupCount - 1 : false;
  const groupComplete = preparation
    ? isPreparationGroupComplete(preparation.group, preparation.checkedUnitIds)
    : false;
  const preparationNotice = groupComplete
    ? isLastGroup ? "PEÇAS SEPARADAS. VAMOS MONTAR!" : "GRUPO CONCLUÍDO. PODE CONTINUAR!"
    : !canAdvance ? "MARQUE AS PEÇAS QUE JÁ ENCONTROU" : undefined;
  const nextLabel = showPreparation
    ? isLastGroup ? "Iniciar montagem" : "Ir para o próximo grupo de peças"
    : isLastStep ? "Concluir montagem" : "Ir para o próximo passo";
  const gesturesEnabled = navigationMode === "gestures";
  const swipe = useStepSwipe({
    enabled: gesturesEnabled && active && !hidden && !isTransitioning,
    stageKey: `${mode}:${stepIndex}:${preparation?.groupIndex ?? 0}`,
    canGoNext: canAdvance,
    canGoPrevious: !isPreview,
    onNext,
    onPrevious,
  });
  const toggleNavigationLabel = gesturesEnabled
    ? "USAR SOMENTE BOTÕES" : "ATIVAR GESTOS: DESLIZE PARA A ESQUERDA PARA AVANÇAR E PARA A DIREITA PARA VOLTAR";

  return (
    <section
      className={[
        "screen",
        "guide-screen",
        mode === 1 ? "mode-1-guide" : "",
        active ? "active" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      data-screen="guide"
      data-step-transition={stepTransitionPhase}
      data-navigation-mode={navigationMode}
      onPointerDownCapture={() => setGestureHintVisible(false)}
      onKeyDownCapture={() => setGestureHintVisible(false)}
      style={{
        "--step-fade-out": `${STEP_TRANSITION_TIMING.fadeOut}ms`,
        "--step-feedback-duration": `${STEP_TRANSITION_TIMING.fadeOut}ms`,
        "--step-fade-in": `${STEP_TRANSITION_TIMING.fadeIn}ms`,
      } as CSSProperties}
      aria-labelledby="guide-title"
      hidden={hidden}
    >
      <header className="guide-header">
        <button
          className="guide-modes-button"
          type="button"
          onClick={onBackToModes}
          aria-label={`Voltar para a escolha dos modos. Modo ${mode} selecionado`}
          title="VOLTAR À ESCOLHA DO MODO"
        >
          <NavigationArrow />
          <span>MODO {mode}</span>
        </button>

        <div className="guide-heading">
          <h1 id="guide-title">{project.name}</h1>
          <p className="sr-only">
            Modo {mode} · {MODE_DETAILS[mode].description}
          </p>
        </div>

        <div className="guide-controls">
          <button className="navigation-mode-button" type="button" aria-pressed={gesturesEnabled}
            aria-label={toggleNavigationLabel} title={toggleNavigationLabel}
            onClick={() => {
              setGestureHintVisible(!gesturesEnabled);
              onToggleNavigation?.();
            }}>
            <SwipeGestureIcon />
          </button>
          <button
            className="captions-button"
            type="button"
            aria-pressed={captionsVisible}
            aria-label={toggleCaptionsLabel}
            title={toggleCaptionsLabel}
            aria-controls={showPreparation ? "guide-step-caption preparation-checklist" : "guide-step-caption assembly-step-layout"}
            onClick={onToggleCaptions}
          >
            <span aria-hidden="true" className={captionsVisible ? "" : "captions-off"}>AA</span>
          </button>
          <button
            className="sound-button"
            type="button"
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? "Desativar sons" : "Ativar sons"}
            onClick={onToggleSound}
          >
            {soundEnabled ? "🔊" : "🔇"}
          </button>
          {gesturesEnabled && gestureHintVisible && active && !hidden && (
            <SwipeGestureHint captionsVisible={captionsVisible} onDismiss={() => setGestureHintVisible(false)} />
          )}
        </div>
      </header>

      <div className="guide-content" inert={isTransitioning} {...swipe}
        aria-describedby={gesturesEnabled ? "guide-swipe-instructions" : undefined}>
        {gesturesEnabled && <p className="sr-only" id="guide-swipe-instructions">
          DESLIZE COM UM DEDO PARA A ESQUERDA PARA AVANÇAR OU PARA A DIREITA PARA VOLTAR.
          OS SÍMBOLOS LATERAIS TAMBÉM PERMITEM TOCAR PARA NAVEGAR. COM A IMAGEM AMPLIADA, O GESTO APENAS MOVE A IMAGEM.
        </p>}
        <section className={`instruction-card ${showPreparation ? "preparation-card" : ""}`} aria-live="polite" aria-busy={isTransitioning}>
          <div className="instruction-topbar">
            <div className="step-badge">
              {showPreparation && preparation
                ? `GRUPO ${preparation.groupIndex + 1} DE ${preparation.groupCount}`
                : isPreview ? "PRÉ-PASSO" : isPreparation ? "PEÇAS" : `PASSO ${currentAssemblyStep}`}
            </div>
            <h2 id="guide-step-caption" hidden={!captionsVisible}>{caption.toLocaleUpperCase("pt-BR")}</h2>
          </div>

          <p className="sr-only">{step.text}</p>
          {showPreparation && preparation ? (
            <PreparationChecklist {...preparation} captionsVisible={captionsVisible} />
          ) : (
            <AssemblyStepLayout
              active={active && !hidden}
              step={step}
              currentAssemblyStep={currentAssemblyStep}
              mode={mode}
              projectIcon={project.icon}
              captionsVisible={captionsVisible}
            />
          )}

        </section>
      </div>

      <footer className="guide-footer">
        <button
          className="nav-button previous"
          type="button"
          aria-label="Voltar para a etapa anterior"
          disabled={isPreview || isTransitioning}
          hidden={isPreview}
          onClick={onPrevious}
        >
          {gesturesEnabled ? <StepNavigationSymbol /> : <NavigationArrow />}
        </button>

        <div className="guide-progress">
          {showPreparation ? preparationNotice && (
            <p className="preparation-footer-note" role="status">
              {preparationNotice}
            </p>
          ) : isPreview || isPreparation ? (
            <p className="guide-intro-status" hidden={!captionsVisible}>{progressText}</p>
          ) : <StepTimeline steps={steps} stepIndex={stepIndex} projectIcon={project.icon}
            active={active && !hidden} captionsVisible={captionsVisible}
            disabled={isTransitioning} onSelectStep={onSelectStep} />}
        </div>

        <button
          className="nav-button next"
          type="button"
          aria-label={nextLabel}
          disabled={!canAdvance || isTransitioning}
          onClick={onNext}
        >
          {gesturesEnabled ? <StepNavigationSymbol complete={isLastStep} /> : <NavigationArrow />}
        </button>
      </footer>

      {active && !hidden && stepTransitionPhase === "feedback" && rewardVersion > 0 && (
        <div className="guide-feedback" role="status">
          <span className="sr-only">{showPreparation ? "GRUPO CONCLUÍDO" : "PASSO CONCLUÍDO"}</span>
          <div key={rewardVersion} className="reward show" aria-hidden="true">⭐</div>
        </div>
      )}
    </section>
  );
}
