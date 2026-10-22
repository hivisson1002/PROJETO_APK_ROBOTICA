import type { OrientationDemonstration } from "../presentation/types";
import { TurnArrows } from "./TurnArrows";

// A vista já está na orientação final. As duas setas são um sinal, não um botão.
export function OrientationIndicator({ demonstration, active }: { demonstration: OrientationDemonstration; active: boolean }) {
  if (!active) return null;
  return <div className="orientation-indicator">
    <img className={`orientation-image-final${demonstration.rotation === "flip" ? " is-mirrored" : ""}`}
      src={demonstration.after} alt={demonstration.afterAlt} draggable={false} />
    <TurnArrows className="orientation-turn-arrows" />
  </div>;
}
