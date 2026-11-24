import type { Mode } from "../domain/models";
import type { Step } from "../presentation/types";
import { DiagramImage } from "./DiagramImage";
import { OrientationIndicator } from "./OrientationIndicator";
import { OrientationDemo } from "./OrientationDemo";
import { TurnArrows } from "./TurnArrows";

type AssemblyStageProps = {
  step: Step;
  currentAssemblyStep: number;
  mode: Mode;
  active?: boolean;
  captionsVisible?: boolean;
};

export function AssemblyStage({
  step,
  currentAssemblyStep,
  mode,
  active = true,
  captionsVisible = true,
}: AssemblyStageProps) {
  const demonstration = step.orientationDemo ?? step.orientationTransition;
  const animateOrientation = mode < 3 && Boolean(demonstration);
  const media = step.image ? (
    step.imageGuide ? <DiagramImage className="assembly-reference-image"
      image={{ src: step.image, ...step.imageGuide }} /> : <img
      className="assembly-reference-image" src={step.image} alt="" draggable={false}
    />
  ) : null;
  const className = [
    "assembly-stage",
    step.image || step.orientationDemo ? "reference-stage" : "",
    step.isPreview ? "preview-stage" : "",
    step.isPreparation ? "inventory-stage" : "",
    step.isMicroStep ? "micro-stage" : "",
    step.orientationDemo ? "orientation-stage" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const ariaLabel = step.image || step.orientationDemo
    ? step.imageAlt
    : `Ilustração do passo ${currentAssemblyStep || 1}`;

  return (
    <div className={className} role={step.orientationDemo || step.orientationChanged ? "group" : "img"}
      aria-label={step.orientationChanged ? `${ariaLabel}. MUDANÇA DE ORIENTAÇÃO` : ariaLabel}>
      {animateOrientation && demonstration ? <OrientationDemo
        key={`${mode}:${currentAssemblyStep}:${demonstration.before}:${demonstration.after}`}
        demonstration={demonstration} active={active} captionsVisible={captionsVisible}
        result={step.orientationDemo ? undefined : media}
      /> : step.orientationDemo ? <OrientationIndicator
        demonstration={step.orientationDemo} active={active}
      /> : media}
      {!animateOrientation && step.orientationChanged && active && <TurnArrows className="assembly-turn-arrows" />}
    </div>
  );
}
