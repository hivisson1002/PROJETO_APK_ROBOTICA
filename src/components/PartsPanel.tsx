import type { CSSProperties } from "react";
import type { Step } from "../types";

type PartsPanelProps = {
  step: Step;
};

export function PartsPanel({ step }: PartsPanelProps) {
  const hasVisualReference = Boolean(step.partsImage || step.sizeImage);
  const hasParts = hasVisualReference || step.parts.length > 0;
  const panelClassName = hasVisualReference ? "parts-panel has-reference" : "parts-panel";
  const listClassName = [
    "parts-list",
    hasVisualReference ? "has-reference" : "",
    step.sizeImage ? "has-size-reference" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <aside className={panelClassName} aria-labelledby="parts-title" hidden={!hasParts}>
      <p className="sr-only" id="parts-title">
        Peças necessárias para este passo
      </p>
      <div className={listClassName}>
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
      </div>
    </aside>
  );
}
