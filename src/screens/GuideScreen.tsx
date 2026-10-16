import { AssemblyStepLayout } from "../components/AssemblyStepLayout";
import { NavigationArrow } from "../components/NavigationArrow";
import { PreparationChecklist } from "../components/PreparationChecklist";
import { MODE_DETAILS } from "../domain/modes";
import { isPreparationGroupComplete } from "../domain/preparation";
import { calculateStepProgress } from "../domain/progress";
import type { Mode } from "../domain/models";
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
  onBackToModes: () => void;
  onPrevious: () => void;
  onNext: () => void;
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
  onBackToModes,
  onPrevious,
  onNext,
  onToggleSound,
  onToggleCaptions,
}: GuideScreenProps) {
  const step = steps[stepIndex];
  const {
    isPreview,
    isPreparation,
    currentAssemblyStep,
    percent,
    isLastStep,
    progressText,
    progressValueText,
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
        </div>
      </header>

      <div className="guide-content">
        <section className={`instruction-card ${showPreparation ? "preparation-card" : ""}`} aria-live="polite">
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
          disabled={isPreview}
          hidden={isPreview}
          onClick={onPrevious}
        >
          <NavigationArrow />
        </button>

        <div className="progress-wrap">
          {showPreparation ? preparationNotice && (
            <p className="preparation-footer-note" role="status">
              {preparationNotice}
            </p>
          ) : <div
            className="progress-track"
            role="progressbar"
            aria-label="Progresso da montagem"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-valuetext={progressValueText}
          >
            <span className="progress-fill" style={{ width: `${percent}%` }} />
            <div className="progress-label">
              <span>{progressText}</span>
              <span>{percent}%</span>
            </div>
          </div>}
        </div>

        <button
          className="nav-button next"
          type="button"
          aria-label={nextLabel}
          disabled={!canAdvance}
          onClick={onNext}
        >
          <NavigationArrow />
        </button>
      </footer>

      <div
        key={rewardVersion}
        className={`reward ${rewardVersion > 0 ? "show" : ""}`}
        aria-hidden="true"
      >
        ⭐
      </div>
    </section>
  );
}
