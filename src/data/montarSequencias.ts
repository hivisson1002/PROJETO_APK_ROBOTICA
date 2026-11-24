import type { Mode } from "../domain/models";
import type { Step } from "../presentation/types";
import type { MontagemDescritor } from "./descritor";
import { groupAssemblySteps } from "./groupAssemblySteps";

export function montarSequencias(descritor: MontagemDescritor): Record<Mode, Step[]> {
  if (descritor.passosModo1.length === 0) {
    throw new Error(`A montagem ${descritor.id} precisa de pelo menos um passo.`);
  }
  const pecasPorId = new Map(descritor.pecas.map((peca) => [peca.id, peca]));
  const detalhados: Step[] = descritor.passosModo1.map(({ pecas, text, ...passo }) => ({
    ...passo,
    text: text ?? (passo.orientationDemo
      ? `${passo.title}. NÃO ACRESCENTE PEÇAS NESTA ETAPA.`
      : `${passo.title}. SIGA A IMAGEM ANTES DE CONTINUAR.`),
    parts: [],
    requiredParts: (pecas ?? []).map(([id, quantity]) => {
      const peca = pecasPorId.get(id);
      if (!peca) throw new Error(`Peça ${id} não cadastrada na montagem ${descritor.id}.`);
      return { ...peca, quantity };
    }),
    imageGuide: passo.sourceFile ? descritor.guias?.[passo.sourceFile] : undefined,
    imageAlt: passo.imageAlt ?? passo.title,
    isMicroStep: true,
  }));

  const previa: Step = {
    title: "Conheça a montagem pronta",
    text: "Observe como a montagem ficará antes de começar.",
    parts: [],
    image: descritor.previa,
    imageAlt: `Modelo final da montagem ${descritor.nome}`,
    isPreview: true,
  };
  const separacao: Step = {
    title: "SEPARE AS PEÇAS",
    text: "Localize as peças do grupo e marque cada unidade que encontrou antes de continuar.",
    parts: [],
    isPreparation: true,
    preparationParts: descritor.pecas,
  };
  const inicio = descritor.pecas.length ? [previa, separacao] : [previa];

  return {
    1: [...inicio, ...detalhados],
    2: [...inicio, ...groupAssemblySteps(detalhados, descritor.grupos[2], { includeOrientationTransitions: true })],
    3: [previa, ...groupAssemblySteps(detalhados, descritor.grupos[3])],
  };
}
