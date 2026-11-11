import type { IllustratedPart, Step } from "../presentation/types";

export type AssemblyStepGroup = {
  throughSource: string;
  title?: string;
  text?: string;
};

function combineRequiredParts(steps: readonly Step[]): IllustratedPart[] {
  const parts = new Map<string, IllustratedPart>();
  for (const step of steps) {
    for (const part of step.requiredParts ?? []) {
      const quantity = (parts.get(part.id)?.quantity ?? 0) + part.quantity;
      parts.set(part.id, { ...part, quantity });
    }
  }
  return [...parts.values()];
}

// Reutiliza a última vista de cada trecho e soma somente as peças novas.
// As regras de navegação e checklist não dependem deste agrupamento visual.
export function groupAssemblySteps(
  source: readonly Step[], groups: readonly AssemblyStepGroup[],
  { includeOrientationTransitions = false }: { includeOrientationTransitions?: boolean } = {},
): Step[] {
  let start = 0;
  const steps = groups.map(({ throughSource, title, text }) => {
    const end = source.findIndex((step, index) => index >= start && step.sourceFile === throughSource);
    if (end < start) throw new Error("Referência de grupo não encontrada no catálogo atualizado.");
    const sourceSteps = source.slice(start, end + 1);
    const reference = source[end];
    const orientation = sourceSteps.find((step) => step.orientationDemo)?.orientationDemo;
    start = end + 1;
    return {
      ...reference,
      title: title ?? reference.title,
      text: text ?? reference.text,
      imageAlt: title ?? reference.imageAlt,
      requiredParts: combineRequiredParts(sourceSteps),
      // Um grupo com qualquer ação de montagem mantém seu reforço positivo.
      isCheck: sourceSteps.every((step) => step.isCheck === true),
      orientationChanged: sourceSteps.some((step) => Boolean(step.orientationDemo || step.orientationChanged)),
      ...(includeOrientationTransitions && orientation ? { orientationTransition: orientation } : {}),
      isMicroStep: false,
    };
  });
  if (start !== source.length) throw new Error("O agrupamento precisa abranger a montagem completa.");
  return steps;
}
