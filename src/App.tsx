import { useState } from "react";
import { DecorativeBricks } from "./components/Decorations";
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

export default function App() {
  const navigation = useScreenNavigation();
  const sound = useSoundFeedback();
  const [captionsVisible, setCaptionsVisible] = useState(true);
  const [guideNavigationMode, setGuideNavigationMode] = useState<GuideNavigationMode>("buttons");
  const flow = useAssemblyFlow({
    guideActive: navigation.isActive("guide"),
    navigate: navigation.navigate,
    playPositiveFeedback: sound.play,
  });

  const currentStep = flow.steps[flow.stepIndex];

  useGuideKeyboard({
    enabled: navigation.screen === "guide" && navigation.active && !flow.isStepTransitioning,
    canGoPrevious: flow.stepIndex > 0 && !currentStep.isPreview,
    onNext: flow.nextStep,
    onPrevious: flow.previousStep,
  });

  return (
    <main className="tablet" id="app">
      <DecorativeBricks />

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
        onBack={() => navigation.navigate("years")}
        onHome={() => navigation.navigate("home")}
        onSelectProject={flow.selectProject}
      />

      <ModesScreen
        active={navigation.isActive("modes")}
        hidden={navigation.isHidden("modes")}
        project={flow.project}
        options={flow.modeOptions}
        onBack={() => navigation.navigate("projects")}
        onHome={() => navigation.navigate("home")}
        onSelectMode={flow.selectMode}
      />

      <GuideScreen
        active={navigation.isActive("guide")}
        hidden={navigation.isHidden("guide")}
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
        onBackToModes={flow.backToModes}
        onPrevious={flow.previousStep}
        onNext={flow.nextStep}
        onSelectStep={flow.selectStep}
        onToggleSound={sound.toggle}
        onToggleCaptions={() => setCaptionsVisible((visible) => !visible)}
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
    </main>
  );
}
