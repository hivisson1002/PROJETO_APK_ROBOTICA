import type { IllustratedPart } from "../presentation/types";
import { AxleSizeComparison } from "./AxleSizeComparison";
import { DiagramImage } from "./DiagramImage";

type RequiredPartsListProps = { parts: readonly IllustratedPart[]; captionsVisible: boolean };

export function RequiredPartsList({ parts, captionsVisible }: RequiredPartsListProps) {
  const singlePiece = parts.length === 1 && parts[0].quantity === 1;
  const repeatedType = parts.length === 1 && parts[0].quantity > 1;
  const axles = parts.filter((part) => part.axleSizeComparison);
  return <div className={`step-parts${singlePiece ? " single-piece" : ""}${repeatedType ? " repeated-type" : ""}${axles.length ? " has-axle" : ""}`}>
    {parts.map((part) => {
      if (part.axleSizeComparison) {
        if (part !== axles[0]) return null;
        return <figure className="step-part" key={part.id}>
          <AxleSizeComparison parts={axles} captionsVisible={captionsVisible} />
        </figure>;
      }
      return <figure className="step-part" key={part.id}
      aria-label={`${part.name}${part.sizeLabel ? `, ${part.sizeLabel}` : ""}, quantidade: ${part.quantity}`}>
      <div className={`step-part-images${part.quantity > 1 ? " repeated-pieces" : ""}`}>
        {Array.from({ length: part.quantity }, (_, index) => <DiagramImage
          key={index} image={part.image} scale={part.imageScale} className="step-part-image"
        />)}
      </div>
      {captionsVisible && <figcaption className="preparation-caption">
        <p className="preparation-name">{part.name}</p>
        {part.sizeLabel && <p className="preparation-size">{part.sizeLabel}</p>}
      </figcaption>}
    </figure>;
    })}
  </div>;
}
