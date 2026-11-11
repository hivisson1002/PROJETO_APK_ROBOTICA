import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  createAssemblyProgress, decideNextStep, decidePreviousStep, decideSelectStep, decideStartAssembly,
  getAssemblyFlowStatus, shouldConfirmAssemblyExit, shouldShowAssemblyStart, updateAssemblyProgress, type AssemblyFlowContext,
} from "../application/assemblyFlow";
import { REQUIRE_PREPARATION_CONFIRMATION } from "../config/preparation";
import { getModeOptions, getSteps, PROJECT_DATA } from "../data/projects";
import type { Mode, ProjectId } from "../domain/models";
import type { ScreenName, Step } from "../presentation/types";
import { usePreparationChecklist } from "./usePreparationChecklist";
import { useStepTransition } from "./useStepTransition";

type AssemblyFlowOptions = {
  guideActive: boolean;
  navigate: (screen: ScreenName) => void;
  playPositiveFeedback: () => void;
};

export function useAssemblyFlow({
  guideActive,
  navigate,
  playPositiveFeedback,
}: AssemblyFlowOptions) {
  const [year, setYear] = useState(3);
  const [projectId, setProjectId] = useState<ProjectId>("excavator");
  const [mode, setMode] = useState<Mode>(1);
  const stepTransition = useStepTransition(guideActive);
  const [{ stepIndex, rewardVersion }, dispatchProgress] = useReducer(
    updateAssemblyProgress, undefined, createAssemblyProgress,
  );

  const project = PROJECT_DATA[projectId];
  const modeOptions = useMemo(() => getModeOptions(projectId), [projectId]);
  const steps = useMemo(() => getSteps(projectId, mode), [projectId, mode]);
  const preparationParts = useMemo(
    () => steps.find((step) => step.isPreparation)?.preparationParts ?? [],
    [steps],
  );
  const showPositiveFeedback = useCallback(() => {
    dispatchProgress({ type: "reward" });
    playPositiveFeedback();
  }, [playPositiveFeedback]);
  const preparation = usePreparationChecklist(
    preparationParts, REQUIRE_PREPARATION_CONFIRMATION,
  );
  const notifiedPreparationCompletion = useRef(0);
  const assemblyStarted = useRef(false);
  const pendingAssemblyStep = useRef<number | null>(null);
  const flowContext = useMemo<AssemblyFlowContext>(() => ({
    steps, stepIndex, mode,
    preparation: {
      groupIndex: preparation.groupIndex,
      groupCount: preparation.groupCount,
      groupComplete: preparation.groupComplete,
    },
    requirePreparationConfirmation: REQUIRE_PREPARATION_CONFIRMATION,
  }), [steps, stepIndex, mode, preparation.groupIndex, preparation.groupCount, preparation.groupComplete]);
  const { isPreparing, canAdvance } = getAssemblyFlowStatus(flowContext);

  const beginGuide = useCallback((guideSteps: readonly Step[]) => {
    stepTransition.cancel();
    preparation.reset();
    dispatchProgress({ type: "restart" });
    assemblyStarted.current = false;
    pendingAssemblyStep.current = shouldShowAssemblyStart(guideSteps, 0, false) ? 0 : null;
    navigate(pendingAssemblyStep.current === null ? "guide" : "assembly-start");
  }, [navigate, preparation.reset, stepTransition.cancel]);

  const enterStep = useCallback((targetIndex: number) => {
    dispatchProgress({ type: "select", stepIndex: targetIndex });
    if (shouldShowAssemblyStart(steps, targetIndex, assemblyStarted.current)) {
      pendingAssemblyStep.current = targetIndex;
      navigate("assembly-start");
    }
  }, [navigate, steps]);

  const selectYear = useCallback(
    (selectedYear: number) => {
      setYear(selectedYear);
      navigate("projects");
    },
    [navigate],
  );

  const selectProject = useCallback(
    (selectedProject: ProjectId) => {
      stepTransition.cancel();
      preparation.reset();
      assemblyStarted.current = false;
      pendingAssemblyStep.current = null;
      setProjectId(selectedProject);
      dispatchProgress({ type: "restart" });
      navigate("modes");
    },
    [navigate, preparation.reset, stepTransition.cancel],
  );

  const selectMode = useCallback(
    (selectedMode: Mode) => {
      setMode(selectedMode);
      beginGuide(getSteps(projectId, selectedMode));
    },
    [beginGuide, projectId],
  );

  const previousStep = useCallback(() => {
    if (stepIndex === 0) return;
    const decision = decidePreviousStep(flowContext);
    stepTransition.start(() => {
      if (decision.type === "previous-group") preparation.previousGroup();
      else dispatchProgress({ type: "previous" });
    });
  }, [flowContext, preparation.previousGroup, stepIndex, stepTransition.start]);

  const advanceStep = useCallback((celebratePreparation: boolean) => {
    if (!guideActive || stepTransition.isTransitioning) return;
    const decision = decideNextStep(flowContext);
    if (decision.type === "blocked") return;
    if (decision.type === "complete") {
      playPositiveFeedback();
      navigate("complete");
      return;
    }
    // A estrela e o som começam na saída do passo atual, sem atrasar o próximo.
    stepTransition.start(() => {
      if (decision.type === "next-group") preparation.nextGroup();
      else enterStep(stepIndex + 1);
    }, celebratePreparation || (decision.type === "advance" && decision.reward) ? showPositiveFeedback : undefined);
  }, [flowContext, guideActive, navigate, playPositiveFeedback, preparation.nextGroup, enterStep, stepIndex,
    stepTransition.isTransitioning, stepTransition.start, showPositiveFeedback]);

  const nextStep = useCallback(() => advanceStep(false), [advanceStep]);

  useEffect(() => {
    const justCompleted = preparation.completionVersion > notifiedPreparationCompletion.current;
    notifiedPreparationCompletion.current = preparation.completionVersion;
    // Reagir à última marcação evita avançar novamente ao voltar a um grupo completo.
    if (justCompleted && isPreparing && preparation.groupComplete) advanceStep(true);
  }, [preparation.completionVersion, preparation.groupComplete, isPreparing, advanceStep]);

  const restartGuide = useCallback(() => beginGuide(steps), [beginGuide, steps]);

  const selectStep = useCallback((selectedStepIndex: number) => {
    if (!guideActive || stepTransition.isTransitioning) return;
    const decision = decideSelectStep(flowContext, selectedStepIndex);
    if (decision.type === "blocked") return;
    // Saltar muda a visualização; não concede reforços por etapas não realizadas.
    stepTransition.start(() => enterStep(decision.stepIndex));
  }, [flowContext, guideActive, stepTransition.isTransitioning, stepTransition.start, enterStep]);

  const backToModes = useCallback(() => {
    stepTransition.cancel();
    navigate("modes");
  }, [navigate, stepTransition.cancel]);

  const requestBackToModes = useCallback(() => {
    stepTransition.cancel();
    navigate(shouldConfirmAssemblyExit(steps, stepIndex) ? "assembly-exit" : "modes");
  }, [navigate, steps, stepIndex, stepTransition.cancel]);

  // Cancelar muda somente a tela: mantém o passo, as peças marcadas e o modo.
  const cancelAssemblyExit = useCallback(() => navigate("guide"), [navigate]);

  const startAssembly = useCallback(() => {
    if (!guideActive || stepTransition.isTransitioning) return;
    const decision = decideStartAssembly(flowContext);
    if (decision.type === "blocked") return;
    stepTransition.start(() => {
      assemblyStarted.current = true;
      pendingAssemblyStep.current = null;
      dispatchProgress(decision);
    });
  }, [flowContext, guideActive, stepTransition.isTransitioning, stepTransition.start]);

  const confirmAssemblyStart = useCallback(() => {
    const targetIndex = pendingAssemblyStep.current;
    if (targetIndex === null) return;
    pendingAssemblyStep.current = null;
    assemblyStarted.current = true;
    dispatchProgress({ type: "select", stepIndex: targetIndex });
    navigate("guide");
  }, [navigate]);

  return {
    year,
    projectId,
    project,
    modeOptions,
    mode,
    stepIndex,
    steps,
    preparationChecklist: isPreparing ? preparation : undefined,
    canAdvance,
    rewardVersion,
    stepTransitionPhase: stepTransition.phase,
    isStepTransitioning: stepTransition.isTransitioning,
    selectYear,
    selectProject,
    selectMode,
    previousStep,
    nextStep,
    selectStep,
    startAssembly,
    confirmAssemblyStart,
    restartGuide,
    backToModes,
    requestBackToModes,
    cancelAssemblyExit,
  };
}
