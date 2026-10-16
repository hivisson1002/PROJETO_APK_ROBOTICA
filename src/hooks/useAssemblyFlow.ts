import { useCallback, useMemo, useReducer, useState } from "react";
import {
  createAssemblyProgress, decideNextStep, decidePreviousStep,
  getAssemblyFlowStatus, updateAssemblyProgress, type AssemblyFlowContext,
} from "../application/assemblyFlow";
import { getModeOptions, getSteps, PROJECT_DATA } from "../data/projects";
import { REQUIRE_PREPARATION_CONFIRMATION } from "../config/preparation";
import type { Mode, ProjectId } from "../domain/models";
import type { ScreenName } from "../presentation/types";
import { usePreparationChecklist } from "./usePreparationChecklist";

type AssemblyFlowOptions = {
  navigate: (screen: ScreenName) => void;
  playPositiveFeedback: () => void;
};

export function useAssemblyFlow({
  navigate,
  playPositiveFeedback,
}: AssemblyFlowOptions) {
  const [year, setYear] = useState(3);
  const [projectId, setProjectId] = useState<ProjectId>("excavator");
  const [mode, setMode] = useState<Mode>(1);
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
  const celebratePreparationGroup = useCallback(() => {
    dispatchProgress({ type: "reward" });
    playPositiveFeedback();
  }, [playPositiveFeedback]);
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
      preparation.reset();
      setProjectId(selectedProject);
      dispatchProgress({ type: "restart" });
      navigate("modes");
    },
    [navigate, preparation.reset],
  );

  const selectMode = useCallback(
    (selectedMode: Mode) => {
      preparation.reset();
      setMode(selectedMode);
      dispatchProgress({ type: "restart" });
      navigate("guide");
    },
    [navigate, preparation.reset],
  );

  const previousStep = useCallback(() => {
    if (decidePreviousStep(flowContext).type === "previous-group") {
      preparation.previousGroup();
      return;
    }
    dispatchProgress({ type: "previous" });
  }, [flowContext, preparation.previousGroup]);

  const nextStep = useCallback(() => {
    const decision = decideNextStep(flowContext);
    switch (decision.type) {
      case "blocked":
        return;
      case "next-group":
        preparation.nextGroup();
        return;
      case "advance":
        dispatchProgress(decision);
        if (decision.reward) playPositiveFeedback();
        return;
      case "complete":
        playPositiveFeedback();
        navigate("complete");
    }
  }, [flowContext, navigate, playPositiveFeedback, preparation.nextGroup]);

  const restartGuide = useCallback(() => {
    preparation.reset();
    dispatchProgress({ type: "restart" });
    navigate("guide");
  }, [navigate, preparation.reset]);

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
    selectYear,
    selectProject,
    selectMode,
    previousStep,
    nextStep,
    restartGuide,
  };
}
