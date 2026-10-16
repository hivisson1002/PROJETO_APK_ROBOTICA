import type { CSSProperties } from "react";
import type { Step } from "../presentation/types";
import { RequiredPartsList } from "./RequiredPartsList";

type PartsPanelProps = {
  step: Step;
  captionsVisible: boolean;
};

export function PartsPanel({ step, captionsVisible }: PartsPanelProps) {
  return (
    <aside className="parts-panel" aria-label="PEÇAS NECESSÁRIAS PARA ESTE PASSO">
      <h3 className="assembly-panel-title" hidden={!captionsVisible}>PEÇAS</h3>
      {step.requiredParts?.length ? <RequiredPartsList parts={step.requiredParts} captionsVisible={captionsVisible} /> : <div className="parts-list">
        {step.partsImage && (
          <img
            className="parts-reference"
            src={step.partsImage}
            alt="Peças necessárias para esta etapa"
          />
        )}
        {step.sizeImage && (
          <img
            className="size-reference"
            src={step.sizeImage}
            alt="Referência visual do tamanho da peça"
          />
        )}
        {!step.partsImage &&
          step.parts.map(([label, color, round]) => {
            const quantity = label.match(/^\d+/)?.[0];
            const swatchStyle = { "--piece-color": color } as CSSProperties;

            return (
              <div key={label} className="part-chip" role="img" aria-label={label}>
                <span
                  className={`piece-swatch ${round ? "piece-round" : ""}`}
                  style={swatchStyle}
                  aria-hidden="true"
                />
                {quantity && (
                  <span className="part-count" aria-hidden="true">
                    {quantity}×
                  </span>
                )}
              </div>
            );
          })}
      </div>}
    </aside>
  );
}
