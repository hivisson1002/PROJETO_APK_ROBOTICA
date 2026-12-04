import type { IllustratedPart } from "../presentation/types";
import { RequiredPartsList } from "./RequiredPartsList";

type PartsPanelProps = {
  parts: readonly IllustratedPart[];
  captionsVisible: boolean;
};

export function PartsPanel({ parts, captionsVisible }: PartsPanelProps) {
  return (
    <aside className="parts-panel" aria-label="PEÇAS NECESSÁRIAS PARA ESTE PASSO">
      <h3 className="assembly-panel-title" hidden={!captionsVisible}>PEÇAS</h3>
      <RequiredPartsList parts={parts} captionsVisible={captionsVisible} />
    </aside>
  );
}
