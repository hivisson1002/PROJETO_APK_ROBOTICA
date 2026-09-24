import { LegoDecor } from "../components/Decorations";
import { ScreenHeader } from "../components/ScreenHeader";
import type { Level, Project, ScreenVisibilityProps } from "../types";

type LevelsScreenProps = ScreenVisibilityProps & {
  project: Project;
  onBack: () => void;
  onHome: () => void;
  onSelectLevel: (level: Level) => void;
};

const levels: readonly Level[] = [1, 2, 3];
const puzzleClasses: Record<Level, string> = {
  1: "one",
  2: "two",
  3: "three",
};

export function LevelsScreen({
  active,
  hidden,
  project,
  onBack,
  onHome,
  onSelectLevel,
}: LevelsScreenProps) {
  return (
    <section
      className={`screen mockup-screen rebuild-levels ${active ? "active" : ""}`}
      data-screen="levels"
      aria-labelledby="levels-title"
      hidden={hidden}
    >
      <LegoDecor variant="pastel" />
      <ScreenHeader
        title={project.name}
        titleId="levels-title"
        backLabel="Voltar para as montagens"
        onBack={onBack}
        onHome={onHome}
      />
      <div className="level-layout rebuilt-level-layout">
        <div
          className="level-robot"
          role="img"
          aria-label={`Modelo da montagem ${project.name}`}
          style={{ backgroundPosition: project.previewPosition }}
        />
        <div className="level-list rebuilt-level-list">
          {levels.map((level) => (
            <button
              key={level}
              className="mock-button level-button"
              type="button"
              onClick={() => onSelectLevel(level)}
            >
              <strong>Nível {level}</strong>
              <span className={`puzzle-set ${puzzleClasses[level]}`} aria-hidden="true">
                {"🧩".repeat(level)}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
