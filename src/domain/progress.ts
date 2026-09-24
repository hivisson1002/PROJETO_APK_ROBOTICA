import type { Step } from "../types";

export interface StepProgress {
  isPreview: boolean;
  isPreparation: boolean;
  assemblyTotal: number;
  currentAssemblyStep: number;
  percent: number;
  isLastStep: boolean;
  progressText: string;
  progressValueText: string;
}

const isAssemblyStep = (step: Step) => !step.isPreview && !step.isPreparation;

export function calculateStepProgress(
  steps: Step[],
  stepIndex: number,
): StepProgress {
  const step = steps[stepIndex];
  const isPreview = Boolean(step.isPreview);
  const isPreparation = Boolean(step.isPreparation);
  const isIntro = isPreview || isPreparation;
  const assemblyTotal = steps.filter(isAssemblyStep).length;
  const currentAssemblyStep = steps
    .slice(0, stepIndex + 1)
    .filter(isAssemblyStep).length;
  const percent =
    isIntro || assemblyTotal === 0
      ? 0
      : Math.round((currentAssemblyStep / assemblyTotal) * 100);
  const isLastStep = !isIntro && currentAssemblyStep === assemblyTotal;

  const progressText = isPreview
    ? "CONHEÇA A MONTAGEM"
    : isPreparation
      ? "SEPARE AS PEÇAS"
      : `PASSO ${currentAssemblyStep} DE ${assemblyTotal}`;

  const progressValueText = isPreview
    ? "Conheça a montagem"
    : isPreparation
      ? "Separe todas as peças"
      : `${currentAssemblyStep} de ${assemblyTotal} etapas`;

  return {
    isPreview,
    isPreparation,
    assemblyTotal,
    currentAssemblyStep,
    percent,
    isLastStep,
    progressText,
    progressValueText,
  };
}
