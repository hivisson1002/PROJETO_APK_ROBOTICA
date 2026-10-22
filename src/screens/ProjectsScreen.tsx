import { LegoDecor } from "../components/Decorations";
import { ScreenHeader } from "../components/ScreenHeader";
import { ProjectPreview } from "../components/ProjectPreview";
import { PROJECT_CARDS, PROJECT_DATA } from "../data/projects";
import type { ProjectId } from "../domain/models";
import type { ScreenVisibilityProps } from "../presentation/types";

type ProjectsScreenProps = ScreenVisibilityProps & {
  year: number;
  onBack: () => void;
  onHome: () => void;
  onSelectProject: (project: ProjectId) => void;
};

export function ProjectsScreen({
  active,
  hidden,
  year,
  onBack,
  onHome,
  onSelectProject,
}: ProjectsScreenProps) {
  return (
    <section
      className={`screen mockup-screen rebuild-projects ${active ? "active" : ""}`}
      data-screen="projects"
      aria-labelledby="projects-title"
      hidden={hidden}
    >
      <LegoDecor variant="pastel" />
      <ScreenHeader
        title={`Montagens ${year}º ano`}
        titleId="projects-title"
        backLabel="Voltar para a escolha do ano"
        onBack={onBack}
        onHome={onHome}
      />
      <div className="project-grid rebuilt-grid">
        {PROJECT_CARDS.map(({ id, artClass, enabled }) => (
          <button
            key={id}
            className="mock-button project-card"
            type="button"
            disabled={!enabled}
            onClick={() => onSelectProject(id)}
          >
            <ProjectPreview project={PROJECT_DATA[id]} className={`robot-art ${artClass}`} decorative />
            <strong>{PROJECT_DATA[id].name}</strong>
          </button>
        ))}
      </div>
    </section>
  );
}
