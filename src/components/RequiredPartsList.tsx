import type { IllustratedPart } from "../presentation/types";
import { DiagramImage } from "./DiagramImage";

type RequiredPartsListProps = { parts: readonly IllustratedPart[]; captionsVisible: boolean };

export function RequiredPartsList({ parts, captionsVisible }: RequiredPartsListProps) {
  const singlePiece = parts.length === 1 && parts[0].quantity === 1;
  return <div className={`step-parts${singlePiece ? " single-piece" : ""}`}>
    {parts.map((part) => <figure className="step-part" key={part.id}
      aria-label={`${part.name}${part.sizeLabel ? `, ${part.sizeLabel}` : ""}, quantidade: ${part.quantity}`}>
      <div className="step-part-images">
        {Array.from({ length: part.quantity }, (_, index) => <DiagramImage
          key={index} image={part.image} className="step-part-image"
        />)}
      </div>
      {captionsVisible && <figcaption className="preparation-caption">
        <p className="preparation-name">{part.name}</p>
        {part.sizeLabel && <p className="preparation-size">{part.sizeLabel}</p>}
      </figcaption>}
    </figure>)}
  </div>;
}
