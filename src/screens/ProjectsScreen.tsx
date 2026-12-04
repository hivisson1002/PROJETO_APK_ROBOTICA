import { useRef } from "react";
import { LegoDecor } from "../components/Decorations";
import { ScreenHeader } from "../components/ScreenHeader";
import { ProjectPreview } from "../components/ProjectPreview";
import type { Project, ScreenVisibilityProps } from "../presentation/types";

const publicationNotice = "MONTAGENS INDISPONÍVEIS NA VERSÃO PÚBLICA POR QUESTÕES DE DIREITOS AUTORAIS.";
const unpublishedThirdYearProjects = [
  { name: "Escavadeira", previewPosition: "0 0" },
  { name: "Colheitadeira", previewPosition: "100% 0", previewClip: "inset(0 0 5% 0)" },
  { name: "Transportando", previewPosition: "0 100%", previewClip: "inset(5% 0 0 0)" },
];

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
  const noticeDialog = useRef<HTMLDialogElement>(null);
  const unpublishedProjects = year === 3 ? unpublishedThirdYearProjects : [];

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
      {projects.length > 0 || unpublishedProjects.length > 0 ? <div className="project-grid rebuilt-grid">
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
        {unpublishedProjects.map(({ name, previewPosition, previewClip }) => (
          <button
            key={name}
            className="mock-button project-card"
            type="button"
            aria-haspopup="dialog"
            onClick={() => noticeDialog.current?.showModal()}
          >
            <span
              className="robot-art project-preview-sprite"
              style={{ backgroundPosition: previewPosition, clipPath: previewClip }}
              aria-hidden="true"
            />
            <span className="project-card-label">
              <strong>{name}</strong>
              <span>Indisponível</span>
            </span>
          </button>
        ))}
      </div> : <p className="projects-empty" role="status">{publicationNotice}</p>}
      {unpublishedProjects.length > 0 && (
        <dialog ref={noticeDialog} className="project-notice" aria-labelledby="publication-notice">
          <p id="publication-notice">{publicationNotice}</p>
          <form method="dialog">
            <button className="primary" type="submit">FECHAR</button>
          </form>
        </dialog>
      )}
    </section>
  );
}
