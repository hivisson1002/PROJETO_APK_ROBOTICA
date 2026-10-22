import { useCallback, useMemo, useReducer, useState } from "react";
import {
  createAssemblyProgress, decideNextStep, decidePreviousStep, decideSelectStep,
  getAssemblyFlowStatus, updateAssemblyProgress, type AssemblyFlowContext,
} from "../application/assemblyFlow";
import { REQUIRE_PREPARATION_CONFIRMATION } from "../config/preparation";
import { getModeOptions, getSteps, PROJECT_DATA } from "../data/projects";
import type { Mode, ProjectId } from "../domain/models";
import type { ScreenName } from "../presentation/types";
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
  const celebratePreparationGroup = useCallback(() => {
    // Confirma o grupo no mesmo tempo de transição, sem avançar automaticamente.
    stepTransition.start(() => {}, showPositiveFeedback);
  }, [stepTransition.start, showPositiveFeedback]);
  const preparation = usePreparationChecklist(
    preparationParts, celebratePreparationGroup, REQUIRE_PREPARATION_CONFIRMATION,
  );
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
      setProjectId(selectedProject);
      dispatchProgress({ type: "restart" });
      navigate("modes");
    },
    [navigate, preparation.reset, stepTransition.cancel],
  );

  const selectMode = useCallback(
    (selectedMode: Mode) => {
      stepTransition.cancel();
      preparation.reset();
      setMode(selectedMode);
      dispatchProgress({ type: "restart" });
      navigate("guide");
    },
    [navigate, preparation.reset, stepTransition.cancel],
  );

  const previousStep = useCallback(() => {
    if (stepIndex === 0) return;
    const decision = decidePreviousStep(flowContext);
    stepTransition.start(() => {
      if (decision.type === "previous-group") preparation.previousGroup();
      else dispatchProgress({ type: "previous" });
    });
  }, [flowContext, preparation.previousGroup, stepIndex, stepTransition.start]);

  const nextStep = useCallback(() => {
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
      else dispatchProgress({ type: "advance", reward: false });
    }, decision.type === "advance" && decision.reward ? showPositiveFeedback : undefined);
  }, [flowContext, guideActive, navigate, playPositiveFeedback, preparation.nextGroup,
    stepTransition.isTransitioning, stepTransition.start, showPositiveFeedback]);

  const restartGuide = useCallback(() => {
    stepTransition.cancel();
    preparation.reset();
    dispatchProgress({ type: "restart" });
    navigate("guide");
  }, [navigate, preparation.reset, stepTransition.cancel]);

  const selectStep = useCallback((selectedStepIndex: number) => {
    if (!guideActive || stepTransition.isTransitioning) return;
    const decision = decideSelectStep(flowContext, selectedStepIndex);
    if (decision.type === "blocked") return;
    // Saltar muda a visualização; não concede reforços por etapas não realizadas.
    stepTransition.start(() => dispatchProgress(decision));
  }, [flowContext, guideActive, stepTransition.isTransitioning, stepTransition.start]);

  const backToModes = useCallback(() => {
    stepTransition.cancel();
    navigate("modes");
  }, [navigate, stepTransition.cancel]);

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
    restartGuide,
    backToModes,
  };
}
