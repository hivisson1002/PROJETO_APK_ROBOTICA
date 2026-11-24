import { useCallback, useEffect, useState } from "react";
import { DecorativeBricks } from "./components/Decorations";
import { getProjectsForYear } from "./data/catalogo";
import { useAssemblyFlow } from "./hooks/useAssemblyFlow";
import { useGuideKeyboard } from "./hooks/useGuideKeyboard";
import { useScreenNavigation } from "./hooks/useScreenNavigation";
import { useSoundFeedback } from "./hooks/useSoundFeedback";
import type { GuideNavigationMode } from "./presentation/stepSwipe";
import { CompleteScreen } from "./screens/CompleteScreen";
import { GuideScreen } from "./screens/GuideScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { ModesScreen } from "./screens/ModesScreen";
import { ProjectsScreen } from "./screens/ProjectsScreen";
import { YearsScreen } from "./screens/YearsScreen";
import { AssemblyStartScreen } from "./screens/AssemblyStartScreen";
import { AssemblyExitScreen } from "./screens/AssemblyExitScreen";
import { ResumeSessionDialog } from "./screens/ResumeSessionDialog";
import { settingsStorage, sqliteSessionRepository, type Settings } from "./services/storage";

export default function App() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    void settingsStorage.loadSettings().then(setSettings).catch(() => setFailed(true));
  }, []);
  if (failed) return <main className="tablet"><p role="alert">NÃO FOI POSSÍVEL ABRIR OS DADOS. FECHE E ABRA O APLICATIVO NOVAMENTE.</p></main>;
  if (!settings) return <main className="tablet"><p role="status">CARREGANDO...</p></main>;
  return <Application initialSettings={settings} />;
}

function Application({ initialSettings }: { initialSettings: Settings }) {
  const navigation = useScreenNavigation();
  const sound = useSoundFeedback(undefined, initialSettings.sound);
  const [captionsVisible, setCaptionsVisible] = useState(initialSettings.captions);
  const [guideNavigationMode, setGuideNavigationMode] = useState<GuideNavigationMode>(initialSettings.navigation);
  const [storageError, setStorageError] = useState(false);
  const onStorageError = useCallback(() => setStorageError(true), []);
  useEffect(() => {
    void settingsStorage.saveSettings({ sound: sound.enabled, captions: captionsVisible, navigation: guideNavigationMode }).catch(onStorageError);
  }, [sound.enabled, captionsVisible, guideNavigationMode, onStorageError]);
  const flow = useAssemblyFlow({
    sessionRepository: sqliteSessionRepository,
    guideActive: navigation.isActive("guide"),
    navigate: navigation.navigate,
    playPositiveFeedback: sound.play,
    onStorageError,
  });

  const currentStep = flow.steps[flow.stepIndex];
  const showingAssemblyStart = navigation.screen === "assembly-start";
  const showingGuideDialog = showingAssemblyStart || navigation.screen === "assembly-exit";

  useGuideKeyboard({
    enabled: navigation.screen === "guide" && navigation.active && !flow.isStepTransitioning,
    canGoPrevious: flow.stepIndex > 0 && !currentStep.isPreview,
    onNext: flow.nextStep,
    onPrevious: flow.previousStep,
  });

  return (
    <main className="tablet" id="app">
      <DecorativeBricks />
      {showingGuideDialog && <div className="guide-dialog-backdrop" aria-hidden="true" />}

      <HomeScreen
        active={navigation.isActive("home")}
        hidden={navigation.isHidden("home")}
        onStart={() => navigation.navigate("years")}
      />

      <YearsScreen
        active={navigation.isActive("years")}
        hidden={navigation.isHidden("years")}
        onBack={() => navigation.navigate("home")}
        onHome={() => navigation.navigate("home")}
        onSelectYear={flow.selectYear}
      />

      <ProjectsScreen
        active={navigation.isActive("projects")}
        hidden={navigation.isHidden("projects")}
        year={flow.year}
        projects={getProjectsForYear(flow.year)}
        onBack={() => navigation.navigate("years")}
        onHome={() => navigation.navigate("home")}
        onSelectProject={flow.selectProject}
      />

      <ModesScreen
        active={navigation.isActive("modes")}
        hidden={navigation.isHidden("modes")}
        project={flow.project}
        options={flow.modeOptions}
        interactionBlocked={flow.loadingSession || Boolean(flow.resumeSession)}
        onBack={() => navigation.navigate("projects")}
        onHome={() => navigation.navigate("home")}
        onSelectMode={flow.selectMode}
      />

      {flow.resumeSession && <ResumeSessionDialog session={flow.resumeSession} busy={flow.loadingSession}
        onContinue={flow.continueSession} onRestart={flow.startOver} onCancel={flow.cancelResume} />}

      <AssemblyStartScreen
        active={navigation.isActive("assembly-start")}
        hidden={navigation.isHidden("assembly-start")}
        captionsVisible={captionsVisible}
        onStart={flow.confirmAssemblyStart}
      />

      <GuideScreen
        active={navigation.isActive("guide") || showingGuideDialog}
        hidden={navigation.isHidden("guide") && !showingGuideDialog}
        interactionBlocked={showingGuideDialog}
        project={flow.project}
        mode={flow.mode}
        stepIndex={flow.stepIndex}
        steps={flow.steps}
        preparation={flow.preparationChecklist}
        canAdvance={flow.canAdvance}
        soundEnabled={sound.enabled}
        captionsVisible={captionsVisible}
        rewardVersion={flow.rewardVersion}
        stepTransitionPhase={flow.stepTransitionPhase}
        navigationMode={guideNavigationMode}
        onToggleNavigation={() => setGuideNavigationMode((current) => current === "buttons" ? "gestures" : "buttons")}
        onBackToModes={flow.requestBackToModes}
        onPrevious={flow.previousStep}
        onNext={flow.nextStep}
        onSelectStep={flow.selectStep}
        onStartAssembly={flow.startAssembly}
        onToggleSound={sound.toggle}
        onToggleCaptions={() => setCaptionsVisible((visible) => !visible)}
      />

      <AssemblyExitScreen
        active={navigation.isActive("assembly-exit")}
        hidden={navigation.isHidden("assembly-exit")}
        onContinue={flow.cancelAssemblyExit}
        onExit={flow.backToModes}
      />

      <CompleteScreen
        active={navigation.isActive("complete")}
        hidden={navigation.isHidden("complete")}
        projectName={flow.project.name}
        onRestart={flow.restartGuide}
        onChooseProject={() => navigation.navigate("projects")}
      />

      <p className="sr-only" aria-live="assertive">
        {navigation.announcement}
      </p>
      {storageError && <div className="storage-error" role="alert">
        NÃO FOI POSSÍVEL GUARDAR OS DADOS. VERIFIQUE O ARMAZENAMENTO DO APARELHO.
        <button type="button" onClick={() => setStorageError(false)}>FECHAR</button>
      </div>}
    </main>
  );
}
