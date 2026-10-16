import { useCallback, useMemo, useState } from "react";
import { getModeOptions, getSteps, PROJECT_DATA } from "../data/projects";
import { REQUIRE_PREPARATION_CONFIRMATION } from "../domain/preparation";
import type { Mode, ProjectId, ScreenName } from "../types";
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
  const [stepIndex, setStepIndex] = useState(0);
  const [rewardVersion, setRewardVersion] = useState(0);

  const project = PROJECT_DATA[projectId];
  const modeOptions = useMemo(() => getModeOptions(projectId), [projectId]);
  const steps = useMemo(() => getSteps(projectId, mode), [projectId, mode]);
  const preparationParts = useMemo(
    () => steps.find((step) => step.isPreparation)?.preparationParts ?? [],
    [steps],
  );
  const celebratePreparationGroup = useCallback(() => {
    setRewardVersion((currentVersion) => currentVersion + 1);
    playPositiveFeedback();
  }, [playPositiveFeedback]);
  const preparation = usePreparationChecklist(preparationParts, celebratePreparationGroup);
  const isPreparing = Boolean(steps[stepIndex]?.isPreparation && mode < 3 && preparation.groupCount > 0);
  const canAdvance = !REQUIRE_PREPARATION_CONFIRMATION || !isPreparing || preparation.groupComplete;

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
      setStepIndex(0);
      setRewardVersion(0);
      navigate("modes");
    },
    [navigate, preparation.reset],
  );

  const selectMode = useCallback(
    (selectedMode: Mode) => {
      preparation.reset();
      setMode(selectedMode);
      setStepIndex(0);
      setRewardVersion(0);
      navigate("guide");
    },
    [navigate, preparation.reset],
  );

  const previousStep = useCallback(() => {
    if (isPreparing && preparation.groupIndex > 0) {
      preparation.previousGroup();
      return;
    }
    setStepIndex((currentStep) => Math.max(0, currentStep - 1));
  }, [isPreparing, preparation.groupIndex, preparation.previousGroup]);

  const nextStep = useCallback(() => {
    if (!canAdvance) return;
    if (isPreparing) {
      if (!preparation.isLastGroup) {
        preparation.nextGroup();
        return;
      }
    }
    if (stepIndex < steps.length - 1) {
      const completedStep = steps[stepIndex];
      setStepIndex((currentStep) => currentStep + 1);

      if (!completedStep.isPreview && !completedStep.isPreparation) {
        setRewardVersion((currentVersion) => currentVersion + 1);
        playPositiveFeedback();
      }
      return;
    }

    playPositiveFeedback();
    navigate("complete");
  }, [canAdvance, isPreparing, navigate, playPositiveFeedback, preparation.isLastGroup, preparation.nextGroup, stepIndex, steps]);

  const restartGuide = useCallback(() => {
    preparation.reset();
    setStepIndex(0);
    setRewardVersion(0);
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
