import { AssemblyStage } from "../components/AssemblyStage";
import { NavigationArrow } from "../components/NavigationArrow";
import { PartsPanel } from "../components/PartsPanel";
import { MODE_DETAILS } from "../domain/modes";
import { calculateStepProgress } from "../domain/progress";
import type {
  Mode,
  Project,
  ScreenVisibilityProps,
  Step,
} from "../types";

type GuideScreenProps = ScreenVisibilityProps & {
  project: Project;
  mode: Mode;
  stepIndex: number;
  steps: Step[];
  soundEnabled: boolean;
  rewardVersion: number;
  onBackToModes: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleSound: () => void;
};

export function GuideScreen({
  active,
  hidden,
  project,
  mode,
  stepIndex,
  steps,
  soundEnabled,
  rewardVersion,
  onBackToModes,
  onPrevious,
  onNext,
  onToggleSound,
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
        >
          <span>MODO {mode}</span>
          <span className={`guide-mode-symbol mode-${mode}`} aria-hidden="true">
            {"🧩".repeat(MODE_DETAILS[mode].supportSymbols)}
          </span>
        </button>

        <div className="guide-heading">
          <h1 id="guide-title">{project.name}</h1>
          <p className="sr-only">
            Modo {mode} · {MODE_DETAILS[mode].description}
          </p>
        </div>

        <button
          className="sound-button"
          type="button"
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? "Desativar sons" : "Ativar sons"}
          onClick={onToggleSound}
        >
          {soundEnabled ? "🔊" : "🔇"}
        </button>
      </header>

      <div className="guide-content">
        <section className="instruction-card" aria-live="polite">
          <div className="instruction-topbar">
            <div className="step-badge">
              {isPreview ? "PRÉ-PASSO" : isPreparation ? "PEÇAS" : `PASSO ${currentAssemblyStep}`}
            </div>
            <h2 hidden={mode === 3}>{step.title}</h2>
          </div>

          <PartsPanel step={step} />

          <p className="sr-only">{step.text}</p>

          <AssemblyStage
            step={step}
            currentAssemblyStep={currentAssemblyStep}
            mode={mode}
            projectIcon={project.icon}
          />

          <div className="visual-hint" aria-hidden="true" hidden>
            ↓
          </div>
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
          <div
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
          </div>
        </div>

        <button
          className="nav-button next"
          type="button"
          aria-label={isLastStep ? "Concluir montagem" : "Ir para o próximo passo"}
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
