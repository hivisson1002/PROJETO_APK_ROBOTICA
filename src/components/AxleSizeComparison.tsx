import type { ReactNode } from "react";
import { getAxleComparisonRows, getAxleLengthMillimeters, getAxleReferenceWidth } from "../presentation/axleSizeComparison";
import type { AxleSizeReference, IllustratedPart } from "../presentation/types";

type AxleSizeComparisonProps = {
  parts: readonly IllustratedPart[];
  captionsVisible: boolean;
  realSize?: boolean;
  renderChoice?: (part: IllustratedPart, unitIndex: number, visual: ReactNode) => ReactNode;
};

// O desenho aplica a escala, mantendo a régua em unidades LEGO.
export function AxleSizeDiagram({ reference, sharedWidth, realSize }: {
  reference: AxleSizeReference; sharedWidth: boolean; realSize: boolean;
}) {
  const width = getAxleReferenceWidth(reference.length);
  const frameWidth = sharedWidth && !realSize ? 656 : width + 16;
  return <svg className="axle-size-diagram" viewBox={`0 0 ${frameWidth} 144`} focusable="false"
    style={realSize ? { width: `calc(${getAxleLengthMillimeters(reference.length) * frameWidth / width}mm * var(--physical-display-scale, 1))` } : undefined}>
    <svg x="8" y="0" width={width} height="80" viewBox={reference.viewBox.join(" ")}
      preserveAspectRatio="xMinYMid meet" overflow="visible">
      <image href={reference.image.src} width={reference.image.width} height={reference.image.height}
        transform={`rotate(${reference.rotation})`} preserveAspectRatio="xMidYMid meet" />
    </svg>
    <g className="axle-size-ruler">
      <path className="axle-size-measure" d={`M8 92H${8 + width}`} />
      {Array.from({ length: reference.length + 1 }, (_, index) => <path key={index}
        className="axle-size-measure" d={`M${8 + index * width / reference.length} 85V${index === 0 || index === reference.length ? 104 : 99}`} />)}
      {Array.from({ length: reference.length }, (_, index) => <text key={index}
        className="axle-size-ruler-number" x={8 + (index + 1) * width / reference.length} y="120">{index + 1}</text>)}
    </g>
  </svg>;
}

// A mesma apresentação serve à checklist e aos passos, sem conhecer seu estado.
export function AxleSizeComparison({ parts, captionsVisible, renderChoice, realSize = false }: AxleSizeComparisonProps) {
  const rows = getAxleComparisonRows(parts);
  if (rows.length === 0) return null;

  return <div className={`axle-size-comparison${renderChoice ? " has-controls" : ""}${realSize ? " is-real-size" : ""}`}
    role="group" aria-label="TAMANHO DOS EIXOS NECESSÁRIOS">
    {rows.map(({ reference, part, unitIndex }) => {
      const description = `${reference.name}, TAMANHO ${reference.length}, PEÇA NECESSÁRIA, UNIDADE ${unitIndex + 1} DE ${part.quantity}`;
      const visual = <div className="axle-size-visual" role="img" aria-label={description}>
        {captionsVisible && <div className="axle-size-caption" aria-hidden="true">
          <span className="axle-size-name">{reference.name}</span>
        </div>}
        <div className="axle-size-graphic" aria-hidden="true">
          {!realSize && <span className="axle-size-pointer">▸</span>}
          <AxleSizeDiagram reference={reference} sharedWidth={Boolean(renderChoice)} realSize={realSize} />
        </div>
      </div>;

      return <div className="axle-size-row is-requested"
        key={`${reference.length}:${unitIndex}`} data-axle-length={reference.length}>
        {renderChoice ? renderChoice(part, unitIndex, visual)
          : <div className="axle-size-choice">{visual}</div>}
      </div>;
    })}
  </div>;
}
