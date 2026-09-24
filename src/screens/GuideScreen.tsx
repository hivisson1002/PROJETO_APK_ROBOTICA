import { AssemblyStage } from "../components/AssemblyStage";
import { NavigationArrow } from "../components/NavigationArrow";
import { PartsPanel } from "../components/PartsPanel";
import { LEVEL_LABELS } from "../data/projects";
import { calculateStepProgress } from "../domain/progress";
import type {
  Level,
  Project,
  ScreenVisibilityProps,
  Step,
} from "../types";

type GuideScreenProps = ScreenVisibilityProps & {
  project: Project;
  level: Level;
  stepIndex: number;
  steps: Step[];
  soundEnabled: boolean;
  rewardVersion: number;
  onBackToLevels: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleSound: () => void;
};

export function GuideScreen({
  active,
  hidden,
  project,
  level,
  stepIndex,
  steps,
  soundEnabled,
  rewardVersion,
  onBackToLevels,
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
        level === 3 ? "level-3-guide" : "",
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
          className="guide-levels-button"
          type="button"
          onClick={onBackToLevels}
          aria-label={`Voltar para a escolha dos níveis. Nível ${level} selecionado`}
        >
          <span>NÍVEIS</span>
          <span className={`guide-level-symbol level-${level}`} aria-hidden="true">
            {"🧩".repeat(level)}
          </span>
        </button>

        <div className="guide-heading">
          <h1 id="guide-title">{project.name}</h1>
          <p className="sr-only">
            Nível {level} · {LEVEL_LABELS[level]}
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
            <h2 hidden={level === 1}>{step.title}</h2>
          </div>

          <PartsPanel step={step} />

          <p className="sr-only">{step.text}</p>

          <AssemblyStage
            step={step}
            currentAssemblyStep={currentAssemblyStep}
            level={level}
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
