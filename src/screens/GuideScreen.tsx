import { useState, type CSSProperties } from "react";
import { AssemblyStepLayout } from "../components/AssemblyStepLayout";
import { NavigationArrow } from "../components/NavigationArrow";
import { PreparationChecklist } from "../components/PreparationChecklist";
import { StepTimeline } from "../components/StepTimeline";
import { GuideSettings } from "../components/GuideSettings";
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
  interactionBlocked?: boolean;
  stepTransitionPhase?: StepTransitionPhase;
  navigationMode?: GuideNavigationMode;
  onToggleNavigation?: () => void;
  onBackToModes: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onSelectStep: (stepIndex: number) => void;
  onStartAssembly: () => void;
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
  interactionBlocked = false,
  stepTransitionPhase = "idle",
  navigationMode = "buttons",
  onToggleNavigation,
  onBackToModes,
  onPrevious,
  onNext,
  onSelectStep,
  onStartAssembly,
  onToggleSound,
  onToggleCaptions,
}: GuideScreenProps) {
  const [gestureHintVisible, setGestureHintVisible] = useState(false);
  const [settingsExpanded, setSettingsExpanded] = useState(false);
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
  const showAssemblyShortcut = isPreview || isPreparation;
  const caption = showPreparation ? preparation?.group[0]?.family ?? "" : step.title;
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
    enabled: gesturesEnabled && active && !hidden && !isTransitioning && !interactionBlocked,
    stageKey: `${mode}:${stepIndex}:${preparation?.groupIndex ?? 0}`,
    canGoNext: canAdvance,
    canGoPrevious: !isPreview,
    onNext,
    onPrevious,
  });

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
      inert={interactionBlocked}
      aria-hidden={interactionBlocked || undefined}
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
          <svg className="mode-return-icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
            <path d="M12 5L5 12L12 19M5 12H20A8 8 0 1 1 20 28H15"
              fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>MODO {mode}</span>
        </button>

        <div className="guide-heading">
          <h1 id="guide-title">{project.name}</h1>
          <p className="sr-only">
            Modo {mode} · {MODE_DETAILS[mode].description}
          </p>
        </div>

        <GuideSettings active={active && !hidden && !interactionBlocked}
          expanded={settingsExpanded} onExpandedChange={setSettingsExpanded}
          gesturesEnabled={gesturesEnabled} captionsVisible={captionsVisible} soundEnabled={soundEnabled}
          captionsControls={showPreparation ? "guide-step-caption preparation-checklist" : "guide-step-caption assembly-step-layout"}
          onToggleNavigation={() => {
            setGestureHintVisible(!gesturesEnabled);
            onToggleNavigation?.();
          }}
          onToggleCaptions={onToggleCaptions} onToggleSound={onToggleSound}>
          {gesturesEnabled && gestureHintVisible && active && !hidden && !interactionBlocked && (
            <SwipeGestureHint captionsVisible={captionsVisible} onDismiss={() => setGestureHintVisible(false)} />
          )}
        </GuideSettings>
      </header>

      <div className="guide-content" inert={isTransitioning} {...swipe}
        aria-describedby={gesturesEnabled ? "guide-swipe-instructions" : undefined}>
        {gesturesEnabled && <p className="sr-only" id="guide-swipe-instructions">
          DESLIZE COM UM DEDO PARA A ESQUERDA PARA AVANÇAR OU PARA A DIREITA PARA VOLTAR.
          OS SÍMBOLOS LATERAIS TAMBÉM PERMITEM TOCAR PARA NAVEGAR. COM A IMAGEM AMPLIADA, O GESTO APENAS MOVE A IMAGEM.
        </p>}
        <section className={`instruction-card ${showPreparation ? "preparation-card" : ""}${!captionsVisible && !isPreview && !isPreparation ? " captions-hidden" : ""}`} aria-live="polite" aria-busy={isTransitioning}>
          <div className={`instruction-topbar${showAssemblyShortcut ? " assembly-shortcut-topbar" : ""}`}>
            {!isPreview && <div className="step-badge">
              {showPreparation && preparation
                ? `GRUPO ${preparation.groupIndex + 1} DE ${preparation.groupCount}`
                : isPreparation ? "PEÇAS" : `PASSO ${currentAssemblyStep}`}
            </div>}
            <h2 id="guide-step-caption" hidden={!captionsVisible}>{caption.toLocaleUpperCase("pt-BR")}</h2>
            {showAssemblyShortcut && <button
              className="primary assembly-shortcut-button"
              type="button"
              aria-label="Passo a passo: começar montagem"
              disabled={isTransitioning}
              onClick={onStartAssembly}
            >
              <span>PASSO A PASSO</span>
              <span aria-hidden="true">▶</span>
            </button>}
          </div>

          <p className="sr-only">{step.text}</p>
          {showPreparation && preparation ? (
            <PreparationChecklist {...preparation} captionsVisible={captionsVisible} active={active && !hidden && !interactionBlocked} />
          ) : (
            <AssemblyStepLayout
              active={active && !hidden && !interactionBlocked}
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
            active={active && !hidden && !interactionBlocked} captionsVisible={captionsVisible}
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

      {active && !hidden && !interactionBlocked && stepTransitionPhase === "feedback" && rewardVersion > 0 && (
        <div className="guide-feedback" role="status">
          <span className="sr-only">{showPreparation ? "GRUPO CONCLUÍDO" : "PASSO CONCLUÍDO"}</span>
          <div key={rewardVersion} className="reward show" aria-hidden="true">⭐</div>
        </div>
      )}
    </section>
  );
}
