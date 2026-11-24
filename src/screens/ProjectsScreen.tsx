import { LegoDecor } from "../components/Decorations";
import { ScreenHeader } from "../components/ScreenHeader";
import { ProjectPreview } from "../components/ProjectPreview";
import type { Project, ScreenVisibilityProps } from "../presentation/types";

type ProjectsScreenProps<Id extends string> = ScreenVisibilityProps & {
  year: number;
  projects: readonly (Project & { id: Id })[];
  onBack: () => void;
  onHome: () => void;
  onSelectProject: (project: Id) => void;
};

export function ProjectsScreen<Id extends string>({
  active,
  hidden,
  year,
  projects,
  onBack,
  onHome,
  onSelectProject,
}: ProjectsScreenProps<Id>) {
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
      {projects.length > 0 ? <div className="project-grid rebuilt-grid">
        {projects.map((project) => (
          <button
            key={project.id}
            className="mock-button project-card"
            type="button"
            onClick={() => onSelectProject(project.id)}
          >
            <ProjectPreview project={project} className="robot-art" decorative />
            <strong>{project.name}</strong>
          </button>
        ))}
      </div> : <p className="projects-empty" role="status">AINDA NÃO HÁ MONTAGENS PARA ESTE ANO</p>}
    </section>
  );
}
