import type { ReactNode } from "react";
import type { DiagramImage as DiagramImageModel, PreparationPart } from "../presentation/types";
import { DiagramImage } from "./DiagramImage";

export type PreparationBeamPart = PreparationPart & {
  preparationBeamColumn: NonNullable<PreparationPart["preparationBeamColumn"]>;
};

type PreparationBeamsProps = {
  parts: readonly PreparationBeamPart[];
  captionsVisible: boolean;
  renderUnit: (part: PreparationPart, index: number, visual?: ReactNode) => ReactNode;
};

// Mantém a imagem original quase horizontal, com uma inclinação leve e escala comum.
function BeamHorizontalView({ image }: { image: DiagramImageModel }) {
  const holes = image.holeCenters;
  if (!holes || holes.length < 2) return <DiagramImage image={image} />;
  const [firstX, firstY] = holes[0];
  const [lastX, lastY] = holes[holes.length - 1];
  const spacing = Math.hypot(lastX - firstX, lastY - firstY) / (holes.length - 1);
  if (spacing === 0) return <DiagramImage image={image} />;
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
  const columns = new Map<string, PreparationBeamPart[]>();
  for (const part of parts) {
    const { label } = part.preparationBeamColumn;
    const column = columns.get(label) ?? [];
    column.push(part);
    columns.set(label, column);
  }

  return <div className="preparation-grid preparation-beams">
    {[...columns].map(([label, column]) => {
      if (column.every((part) => part.preparationBeamColumn.horizontal)) {
        column.sort((a, b) => (a.image.holeCenters?.length ?? 0) - (b.image.holeCenters?.length ?? 0));
      }
      return <article className="preparation-part preparation-beam-column" key={label} aria-label={label}>
        {captionsVisible && <div className="preparation-caption">
          <p className="preparation-name">{label}</p>
        </div>}
        <div className="preparation-beam-items">
          {column.flatMap((part) => {
            const { horizontal, crop } = part.preparationBeamColumn;
            const visual = horizontal ? <BeamHorizontalView image={part.image} />
              : <DiagramImage image={{ ...part.image, crop: crop ?? part.image.crop }} />;
            return Array.from({ length: part.quantity }, (_, index) =>
              <div className="preparation-beam-item" key={`${part.id}:${index}`}>
                {renderUnit(part, index, visual)}
                {captionsVisible && <p className="preparation-size">{part.sizeLabel}</p>}
              </div>,
            );
          })}
        </div>
      </article>;
    })}
  </div>;
}
