import type { Mode } from "../domain/models";
import type { Step } from "../presentation/types";
import { AssemblyIllustration } from "./AssemblyIllustration";
import { DiagramImage } from "./DiagramImage";
import { OrientationDemo } from "./OrientationDemo";

type AssemblyStageProps = {
  step: Step;
  currentAssemblyStep: number;
  mode: Mode;
  projectIcon: string;
  active?: boolean;
  captionsVisible?: boolean;
};

export function AssemblyStage({
  step,
  currentAssemblyStep,
  mode,
  projectIcon,
  active = true,
  captionsVisible = true,
}: AssemblyStageProps) {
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
    <div className={className} role={step.orientationDemo ? "group" : "img"} aria-label={ariaLabel}>
      {step.orientationDemo ? <OrientationDemo
        key={`${step.orientationDemo.before}:${step.orientationDemo.after}`}
        demonstration={step.orientationDemo} active={active} captionsVisible={captionsVisible}
      /> : step.image ? (
        step.imageGuide ? <DiagramImage className="assembly-reference-image"
          image={{ src: step.image, ...step.imageGuide }} /> : <img
          className="assembly-reference-image"
          src={step.image}
          alt=""
          draggable={false}
        />
      ) : (
        <AssemblyIllustration
          stage={step.stage ?? 0}
          hint={Boolean(step.hint && mode < 3)}
          projectIcon={projectIcon}
        />
      )}
    </div>
  );
}
