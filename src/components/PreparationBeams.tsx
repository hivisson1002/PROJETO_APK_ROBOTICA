import type { ReactNode } from "react";
import type { DiagramImage as DiagramImageModel, PreparationPart } from "../presentation/types";
import { DiagramImage } from "./DiagramImage";

type PreparationBeamsProps = {
  parts: readonly PreparationPart[];
  captionsVisible: boolean;
  renderUnit: (part: PreparationPart, index: number, visual?: ReactNode) => ReactNode;
};

// Mantém a imagem original quase horizontal, com uma inclinação leve e escala comum.
function BeamHorizontalView({ image }: { image: DiagramImageModel }) {
  const holes = image.holeCenters!;
  const [firstX, firstY] = holes[0];
  const [lastX, lastY] = holes[holes.length - 1];
  const spacing = Math.hypot(lastX - firstX, lastY - firstY) / (holes.length - 1);
  const scale = 64 / spacing;
  const rotation = -Math.atan2(lastY - firstY, lastX - firstX) * 180 / Math.PI;
  const start = 320 - (holes.length - 1) * 32;
  return <svg className="preparation-beam-diagram" viewBox="0 0 640 144" aria-hidden="true" focusable="false">
    <g transform="rotate(-4 320 72)">
      <image href={image.src} width={image.width} height={image.height}
        transform={`translate(${start} 48) scale(${scale}) rotate(${rotation}) translate(${-firstX} ${-firstY})`} />
      {holes.map((_, index) => <text className="beam-hole-number" key={index}
        x={start + index * 64} y="48">{index + 1}</text>)}
    </g>
  </svg>;
}

export function PreparationBeams({ parts, captionsVisible, renderUnit }: PreparationBeamsProps) {
  const white = parts.filter((part) => part.image.holeCenters?.length)
    .sort((a, b) => a.image.holeCenters!.length - b.image.holeCenters!.length);
  const blue = parts.filter((part) => !part.image.holeCenters?.length);

  return <div className="preparation-grid preparation-beams">
    {[
      { name: "VIGAS BRANCAS", parts: white, horizontal: true },
      { name: "VIGAS AZUIS EM L", parts: blue, horizontal: false },
    ].map((column) => <article className="preparation-part preparation-beam-column" key={column.name}
      aria-label={column.name}>
      {captionsVisible && <div className="preparation-caption">
        <p className="preparation-name">{column.name}</p>
      </div>}
      <div className="preparation-beam-items">
        {column.parts.flatMap((part) => Array.from({ length: part.quantity }, (_, index) =>
          <div className="preparation-beam-item" key={`${part.id}:${index}`}>
            {renderUnit(part, index, column.horizontal
              ? <BeamHorizontalView image={part.image} />
              : <DiagramImage image={{ ...part.image, crop: [16, 144, 612, 352] }} />)}
            {captionsVisible && <p className="preparation-size">{part.sizeLabel}</p>}
          </div>,
        ))}
      </div>
    </article>)}
  </div>;
}
