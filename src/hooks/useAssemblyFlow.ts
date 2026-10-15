import { useCallback, useMemo, useState } from "react";
import { getModeOptions, getSteps, PROJECT_DATA } from "../data/projects";
import type { Mode, ProjectId, ScreenName } from "../types";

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

  const selectYear = useCallback(
    (selectedYear: number) => {
      setYear(selectedYear);
      navigate("projects");
    },
    [navigate],
  );

  const selectProject = useCallback(
    (selectedProject: ProjectId) => {
      setProjectId(selectedProject);
      navigate("modes");
    },
    [navigate],
  );

  const selectMode = useCallback(
    (selectedMode: Mode) => {
      setMode(selectedMode);
      setStepIndex(0);
      setRewardVersion(0);
      navigate("guide");
    },
    [navigate],
  );

  const previousStep = useCallback(() => {
    setStepIndex((currentStep) => Math.max(0, currentStep - 1));
  }, []);

  const nextStep = useCallback(() => {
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
  }, [navigate, playPositiveFeedback, stepIndex, steps]);

  const restartGuide = useCallback(() => {
    setStepIndex(0);
    setRewardVersion(0);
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
    rewardVersion,
    selectYear,
    selectProject,
    selectMode,
    previousStep,
    nextStep,
    restartGuide,
  };
}
