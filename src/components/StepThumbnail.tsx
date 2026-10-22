import type { Step } from "../presentation/types";
import { AssemblyIllustration } from "./AssemblyIllustration";
import { DiagramImage } from "./DiagramImage";
import { TurnArrows } from "./TurnArrows";

type StepThumbnailProps = { step: Step; projectIcon: string };

// Miniaturas sempre estáticas, mesmo quando a área principal demonstra o giro.
export function StepThumbnail({ step, projectIcon }: StepThumbnailProps) {
  const source = step.orientationDemo?.after ?? step.image;
  const mirror = step.orientationDemo?.rotation === "flip";
  const crop = step.imageGuide?.crop;
  return (
    <span className="step-thumbnail" aria-hidden="true">
      {source ? (
        crop && step.imageGuide ? <DiagramImage className="step-thumbnail-image" image={{
          src: source, width: step.imageGuide.width, height: step.imageGuide.height, crop,
        }} /> : <img
          className={`step-thumbnail-image${mirror ? " is-mirrored" : ""}`}
          src={source} alt="" loading="lazy" decoding="async" draggable={false}
        />
      ) : <AssemblyIllustration stage={step.stage ?? 0} hint={false} projectIcon={projectIcon} />}
      {(step.orientationDemo || step.orientationChanged) && <span className="step-thumbnail-turn"><TurnArrows /></span>}
    </span>
  );
}
