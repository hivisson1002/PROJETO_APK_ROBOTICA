import { MODE_DETAILS, MODE_ORDER } from "../domain/modes";
import type { Mode } from "../domain/models";
import { countAssemblySteps } from "../domain/progress";
import type { ModeOption, Project } from "../presentation/types";
import { CATALOGO } from "./catalogoPublico";
import type { MontagemDescritor } from "./descritor";
import { montarSequencias } from "./montarSequencias";

export { CATALOGO };
export type ProjectId = (typeof CATALOGO)[number]["id"];

export function criarCatalogo<Id extends string>(descritores: readonly (MontagemDescritor & { id: Id })[]) {
  const montagens = descritores.map((descritor) => ({
    anos: descritor.anos,
    project: { id: descritor.id, name: descritor.nome, previewImage: descritor.previa },
    steps: montarSequencias(descritor),
  }));
  const porId = new Map<string, (typeof montagens)[number]>();
  for (const montagem of montagens) {
    const { id } = montagem.project;
    if (porId.has(id)) throw new Error(`Id de montagem duplicado: ${id}`);
    porId.set(id, montagem);
  }

  function buscar(id: string) {
    const montagem = porId.get(id);
    if (!montagem) throw new Error(`Montagem fora do catálogo: ${id}`);
    return montagem;
  }

  return {
    getProject: (id: string): Project & { id: Id } => buscar(id).project,
    getSteps: (id: string, mode: Mode) => buscar(id).steps[mode],
    getModeOptions: (id: string): ModeOption[] => {
      const { steps } = buscar(id);
      return MODE_ORDER.map((mode) => ({ mode, ...MODE_DETAILS[mode], stepCount: countAssemblySteps(steps[mode]) }));
    },
    getProjectsForYear: (year: number) => montagens
      .filter(({ anos }) => anos.includes(year))
      .map(({ project }) => project),
  };
}

export const { getProject, getSteps, getModeOptions, getProjectsForYear } = criarCatalogo(CATALOGO);
export const defaultProjectId = CATALOGO[0].id;
