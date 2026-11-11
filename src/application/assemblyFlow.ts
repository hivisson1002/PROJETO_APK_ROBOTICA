import type { Mode, Step } from "../domain/models";
import { isAssemblyStep } from "../domain/progress";

export interface AssemblyProgress {
  stepIndex: number;
  rewardVersion: number;
}

export interface AssemblyFlowContext {
  steps: readonly Step[];
  stepIndex: number;
  mode: Mode;
  preparation: {
    groupIndex: number;
    groupCount: number;
    groupComplete: boolean;
  };
  requirePreparationConfirmation: boolean;
}

export type NextStepDecision =
  | { type: "blocked" }
  | { type: "next-group" }
  | { type: "advance"; reward: boolean }
  | { type: "complete" };

export type PreviousStepDecision = { type: "previous-group" } | { type: "previous" };

export type SelectStepDecision = { type: "blocked" } | { type: "select"; stepIndex: number };

export type AssemblyProgressAction =
  | { type: "advance"; reward: boolean }
  | { type: "previous" }
  | { type: "reward" }
  | { type: "select"; stepIndex: number }
  | { type: "restart" };

export function createAssemblyProgress(): AssemblyProgress {
  return { stepIndex: 0, rewardVersion: 0 };
}

// A aplicação decide o fluxo; o hook apenas aplica o estado e os efeitos.
export function getAssemblyFlowStatus(context: AssemblyFlowContext) {
  const isPreparing = Boolean(context.steps[context.stepIndex]?.isPreparation
    && context.mode < 3 && context.preparation.groupCount > 0);
  const canAdvance = !context.requirePreparationConfirmation
    || !isPreparing || context.preparation.groupComplete;
  const isLastGroup = context.preparation.groupIndex === context.preparation.groupCount - 1;
  return { isPreparing, canAdvance, isLastGroup };
}

export function decideNextStep(context: AssemblyFlowContext): NextStepDecision {
  const { isPreparing, canAdvance, isLastGroup } = getAssemblyFlowStatus(context);
  if (!canAdvance) return { type: "blocked" };
  if (isPreparing && !isLastGroup) return { type: "next-group" };
  if (context.stepIndex < context.steps.length - 1) {
    const step = context.steps[context.stepIndex];
    return { type: "advance", reward: isAssemblyStep(step) && !step.isCheck };
  }
  return { type: "complete" };
}

export function decidePreviousStep(context: AssemblyFlowContext): PreviousStepDecision {
  if (getAssemblyFlowStatus(context).isPreparing && context.preparation.groupIndex > 0) {
    return { type: "previous-group" };
  }
  return { type: "previous" };
}

export function decideSelectStep(context: AssemblyFlowContext, stepIndex: number): SelectStepDecision {
  if (!Number.isInteger(stepIndex) || stepIndex < 0 || stepIndex >= context.steps.length
    || stepIndex === context.stepIndex) return { type: "blocked" };
  const current = context.steps[context.stepIndex];
  if (!current || !isAssemblyStep(current) || !isAssemblyStep(context.steps[stepIndex])) {
    return { type: "blocked" };
  }
  return { type: "select", stepIndex };
}

export function decideStartAssembly(context: AssemblyFlowContext): SelectStepDecision {
  const current = context.steps[context.stepIndex];
  if (!current || (!current.isPreview && !current.isPreparation)) return { type: "blocked" };
  const stepIndex = context.steps.findIndex(isAssemblyStep);
  return stepIndex < 0 ? { type: "blocked" } : { type: "select", stepIndex };
}

export function shouldShowAssemblyStart(steps: readonly Step[], stepIndex: number, alreadyStarted: boolean): boolean {
  return !alreadyStarted && stepIndex >= 0 && stepIndex === steps.findIndex(isAssemblyStep);
}

export function shouldConfirmAssemblyExit(steps: readonly Step[], stepIndex: number): boolean {
  const step = steps[stepIndex];
  return Boolean(step && isAssemblyStep(step));
}

export function updateAssemblyProgress(
  state: AssemblyProgress,
  action: AssemblyProgressAction,
): AssemblyProgress {
  switch (action.type) {
    case "advance":
      return {
        stepIndex: state.stepIndex + 1,
        rewardVersion: state.rewardVersion + (action.reward ? 1 : 0),
      };
    case "previous":
      return { ...state, stepIndex: Math.max(0, state.stepIndex - 1) };
    case "reward":
      return { ...state, rewardVersion: state.rewardVersion + 1 };
    case "select":
      return { ...state, stepIndex: action.stepIndex };
    case "restart":
      return createAssemblyProgress();
  }
}
