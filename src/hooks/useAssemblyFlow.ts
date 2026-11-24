import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  createAssemblyProgress, decideNextStep, decidePreviousStep, decideSelectStep, decideStartAssembly,
  getAssemblyFlowStatus, shouldConfirmAssemblyExit, shouldShowAssemblyStart, updateAssemblyProgress, type AssemblyFlowContext,
} from "../application/assemblyFlow";
import type { Session, SessionRepository } from "../application/sessionRepository";
import { REQUIRE_PREPARATION_CONFIRMATION } from "../config/preparation";
import { defaultProjectId, getModeOptions, getProject, getSteps, type ProjectId } from "../data/catalogo";
import type { Mode } from "../domain/models";
import type { ScreenName, Step } from "../presentation/types";
import { usePreparationChecklist } from "./usePreparationChecklist";
import { useStepTransition } from "./useStepTransition";

type AssemblyFlowOptions = {
  sessionRepository: SessionRepository;
  guideActive: boolean;
  navigate: (screen: ScreenName) => void;
  playPositiveFeedback: () => void;
  onStorageError: () => void;
};

export function useAssemblyFlow({
  sessionRepository,
  guideActive,
  navigate,
  playPositiveFeedback,
  onStorageError,
}: AssemblyFlowOptions) {
  const [year, setYear] = useState(3);
  const [projectId, setProjectId] = useState<ProjectId>(defaultProjectId);
  const [mode, setMode] = useState<Mode>(1);
  const [session, setSession] = useState<Session | null>(null);
  const [resumeSession, setResumeSession] = useState<Session | null>(null);
  const [loadingSession, setLoadingSession] = useState(false);
  const selectionBusy = useRef(false);
  const stepTransition = useStepTransition(guideActive);
  const [{ stepIndex, rewardVersion }, dispatchProgress] = useReducer(
    updateAssemblyProgress, undefined, createAssemblyProgress,
  );

  const project = getProject(projectId);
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

  useEffect(() => {
    if (!session || session.projectId !== projectId || session.mode !== mode) return;
    void sessionRepository.saveProgress({ ...session, stepIndex, groupIndex: preparation.groupIndex,
      checkedUnitIds: [...preparation.checkedUnitIds] }).catch(onStorageError);
  }, [sessionRepository, session, projectId, mode, stepIndex, preparation.groupIndex, preparation.checkedUnitIds, onStorageError]);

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
      setSession(null);
      preparation.reset();
      assemblyStarted.current = false;
      pendingAssemblyStep.current = null;
      setProjectId(selectedProject);
      dispatchProgress({ type: "restart" });
      navigate("modes");
    },
    [navigate, preparation.reset, stepTransition.cancel],
  );

  const openSession = useCallback((next: Session, restore: boolean) => {
    const guideSteps = getSteps(next.projectId, next.mode);
    setMode(next.mode);
    setResumeSession(null);
    if (restore) {
      const safeIndex = Math.max(0, Math.min(next.stepIndex, guideSteps.length - 1));
      stepTransition.cancel();
      preparation.restore(next.groupIndex, next.checkedUnitIds);
      dispatchProgress({ type: "select", stepIndex: safeIndex });
      assemblyStarted.current = !guideSteps[safeIndex].isPreview && !guideSteps[safeIndex].isPreparation;
      pendingAssemblyStep.current = null;
      navigate("guide");
    } else beginGuide(guideSteps);
    setSession(next);
  }, [beginGuide, navigate, preparation.restore, stepTransition.cancel]);

  const selectMode = useCallback(async (selectedMode: Mode) => {
    if (selectionBusy.current) return;
    selectionBusy.current = true;
    setLoadingSession(true);
    try {
      const existing = await sessionRepository.findSession(projectId, selectedMode);
      if (existing) setResumeSession(existing);
      else openSession(await sessionRepository.createSession(projectId, selectedMode), false);
    } catch { onStorageError(); }
    finally { selectionBusy.current = false; setLoadingSession(false); }
  }, [sessionRepository, openSession, onStorageError, projectId]);

  const continueSession = useCallback(() => {
    if (resumeSession) openSession(resumeSession, true);
  }, [openSession, resumeSession]);

  const startOver = useCallback(async () => {
    if (!resumeSession || selectionBusy.current) return;
    selectionBusy.current = true;
    setLoadingSession(true);
    try {
      openSession(await sessionRepository.restartSession(resumeSession), false);
    } catch { onStorageError(); }
    finally { selectionBusy.current = false; setLoadingSession(false); }
  }, [sessionRepository, resumeSession, openSession, onStorageError]);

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
      if (!session) return;
      setSession(null);
      playPositiveFeedback();
      navigate("complete");
      void sessionRepository.finishSession(session.id, "concluida").catch(onStorageError);
      return;
    }
    // A estrela e o som começam na saída do passo atual, sem atrasar o próximo.
    stepTransition.start(() => {
      if (decision.type === "next-group") preparation.nextGroup();
      else enterStep(stepIndex + 1);
    }, celebratePreparation || (decision.type === "advance" && decision.reward) ? showPositiveFeedback : undefined);
  }, [flowContext, guideActive, navigate, playPositiveFeedback, preparation.nextGroup, enterStep, stepIndex,
    stepTransition.isTransitioning, stepTransition.start, showPositiveFeedback, sessionRepository, session, onStorageError]);

  const nextStep = useCallback(() => advanceStep(false), [advanceStep]);

  useEffect(() => {
    const justCompleted = preparation.completionVersion > notifiedPreparationCompletion.current;
    notifiedPreparationCompletion.current = preparation.completionVersion;
    // Reagir à última marcação evita avançar novamente ao voltar a um grupo completo.
    if (justCompleted && isPreparing && preparation.groupComplete) advanceStep(true);
  }, [preparation.completionVersion, preparation.groupComplete, isPreparing, advanceStep]);

  const restartGuide = useCallback(() => { void selectMode(mode); }, [mode, selectMode]);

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
    resumeSession,
    loadingSession,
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
    continueSession,
    startOver,
    cancelResume: () => setResumeSession(null),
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
