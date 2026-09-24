import type { Level, Step } from "../types";
import { AssemblyIllustration } from "./AssemblyIllustration";

type AssemblyStageProps = {
  step: Step;
  currentAssemblyStep: number;
  level: Level;
  projectIcon: string;
};

export function AssemblyStage({
  step,
  currentAssemblyStep,
  level,
  projectIcon,
}: AssemblyStageProps) {
  const className = [
    "assembly-stage",
    step.image ? "reference-stage" : "",
    step.isPreview ? "preview-stage" : "",
    step.isPreparation ? "inventory-stage" : "",
    step.isMicroStep ? "micro-stage" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const ariaLabel = step.image
    ? step.imageAlt
    : `Ilustração do passo ${currentAssemblyStep || 1}`;

  return (
    <div className={className} role="img" aria-label={ariaLabel}>
      {step.image ? (
        <img
          className="assembly-reference-image"
          src={step.image}
          alt=""
          draggable={false}
        />
      ) : (
        <AssemblyIllustration
          stage={step.stage ?? 0}
          hint={Boolean(step.hint && level > 1)}
          projectIcon={projectIcon}
        />
      )}
    </div>
  );
}
