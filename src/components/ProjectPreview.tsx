import type { Project } from "../presentation/types";

type ProjectPreviewProps = { project: Pick<Project, "name" | "previewImage">; className: string; decorative?: boolean };

// A seleção da montagem e dos modos compartilha a mesma referência visual.
export function ProjectPreview({ project, className, decorative = false }: ProjectPreviewProps) {
  const label = `MODELO DA MONTAGEM ${project.name.toLocaleUpperCase("pt-BR")}`;
  return (
    <img className={`${className} project-preview-image`} src={project.previewImage}
      alt={decorative ? "" : label} draggable={false} />
  );
}
