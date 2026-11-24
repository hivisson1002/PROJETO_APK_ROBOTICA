import { LegoDecor } from "../components/Decorations";
import { ScreenHeader } from "../components/ScreenHeader";
import { ProjectPreview } from "../components/ProjectPreview";
import type { Mode } from "../domain/models";
import type { ModeOption, Project, ScreenVisibilityProps } from "../presentation/types";

type ModesScreenProps = ScreenVisibilityProps & {
  project: Project;
  options: readonly ModeOption[];
  onBack: () => void;
  onHome: () => void;
  onSelectMode: (mode: Mode) => void;
  interactionBlocked?: boolean;
};

const puzzleClasses = {
  1: "one",
  2: "two",
  3: "three",
};

export function ModesScreen({
  active,
  hidden,
  project,
  options,
  onBack,
  onHome,
  onSelectMode,
  interactionBlocked = false,
}: ModesScreenProps) {
  return (
    <section
      className={`screen mockup-screen rebuild-modes ${active ? "active" : ""}`}
      data-screen="modes"
      aria-labelledby="modes-title"
      hidden={hidden}
      inert={interactionBlocked}
    >
      <LegoDecor variant="pastel" />
      <ScreenHeader
        title={project.name}
        titleId="modes-title"
        backLabel="Voltar para as montagens"
        onBack={onBack}
        onHome={onHome}
      />
      <div className="mode-layout rebuilt-mode-layout">
        <ProjectPreview project={project} className="mode-robot" />
        <div className="mode-list rebuilt-mode-list">
          {options.map(({ mode, label, description, supportSymbols, stepCount }) => (
            <button
              key={mode}
              className="mock-button mode-button"
              type="button"
              onClick={() => onSelectMode(mode)}
            >
              <span className="mode-button-copy">
                <strong>{label}</strong>
                <span className="mode-step-count">
                  {stepCount} {stepCount === 1 ? "PASSO" : "PASSOS"}
                </span>
              </span>
              <span className="mode-support">
                <span className={`puzzle-set ${puzzleClasses[mode]}`} aria-hidden="true">
                  {"🧩".repeat(supportSymbols)}
                </span>
                <span className="mode-support-label">{description}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
