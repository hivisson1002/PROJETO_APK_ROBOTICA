import { getGroupUnitIds, getPreparationUnitId } from "../domain/preparation";
import type { ReactNode } from "react";
import type { PreparationChecklistModel, PreparationPart } from "../presentation/types";
import { AxleSizeComparison } from "./AxleSizeComparison";
import { DiagramImage } from "./DiagramImage";
import { ZoomableAssembly } from "./ZoomableAssembly";
import { PreparationBeams } from "./PreparationBeams";

type PreparationChecklistProps = PreparationChecklistModel & { captionsVisible?: boolean; active?: boolean };

export function PreparationChecklist({ group, checkedUnitIds, onToggleUnit, captionsVisible = true, active = true }: PreparationChecklistProps) {
  const unitIds = getGroupUnitIds(group);
  const checkedCount = unitIds.filter((id) => checkedUnitIds.has(id)).length;
  const singleUnitsOnly = group.every((part) => part.quantity === 1);
  const axles = group.filter((part) => part.axleSizeComparison);
  const isBeamGroup = group.length > 0 && group.every((part) => part.family === "VIGAS")
    && group.some((part) => part.image.holeCenters?.length)
    && group.some((part) => !part.image.holeCenters?.length);

  function renderUnit(part: PreparationPart, index: number, visual?: ReactNode) {
    const unitId = getPreparationUnitId(part.id, index);
    const checked = checkedUnitIds.has(unitId);
    return <div className={`preparation-unit ${checked ? "is-checked" : ""}`} key={unitId}
      data-swipe-ignore="true"
      onClick={(event) => {
        if (event.defaultPrevented) return;
        // Mantém o toque na peça; cada controle interativo trata a própria ação.
        if (event.target instanceof Element && event.target.closest("button, input, select, textarea, a")) return;
        onToggleUnit(unitId);
      }}>
      <ZoomableAssembly active={active}
        ariaLabel={`AMPLIAÇÃO: ${part.name}${part.sizeLabel ? `, ${part.sizeLabel}` : ""}`}>
        {visual ?? <DiagramImage image={part.image} scale={part.imageScale} />}
      </ZoomableAssembly>
      <input type="checkbox" checked={checked} onChange={() => onToggleUnit(unitId)}
        aria-label={`${part.name}${part.sizeLabel ? `, ${part.sizeLabel}` : ""}, unidade ${index + 1} de ${part.quantity}`} />
    </div>;
  }

  return (
    <div className="preparation-checklist" id="preparation-checklist">
      <p className="preparation-status" role="status">
        {checkedCount} DE {unitIds.length} PEÇAS LOCALIZADAS
      </p>
      {isBeamGroup ? <PreparationBeams parts={group} captionsVisible={captionsVisible} renderUnit={renderUnit} /> :
      <div className={`preparation-grid ${singleUnitsOnly ? "single-units" : ""} ${group.length > 4 ? "many-types" : ""}`}>
        {group.map((part) => {
          if (part.axleSizeComparison) {
            if (part !== axles[0]) return null;
            return <article className="preparation-part preparation-axles" key={part.id}>
            <AxleSizeComparison parts={axles} captionsVisible={captionsVisible} realSize
              renderChoice={(axle, unitIndex, visual) => {
                const unitId = getPreparationUnitId(axle.id, unitIndex);
                const checked = checkedUnitIds.has(unitId);
                return <label className={`axle-size-choice${checked ? " is-checked" : ""}`}>
                  {visual}
                  <input type="checkbox" checked={checked} onChange={() => onToggleUnit(unitId)}
                    aria-label={`${axle.name}, ${axle.sizeLabel}, unidade ${unitIndex + 1} de ${axle.quantity}`} />
                </label>;
              }} />
            </article>;
          }
          return <article className={`preparation-part ${part.quantity > 2 ? "has-many-units" : ""}`} key={part.id}>
            <div className="preparation-units">
              {Array.from({ length: part.quantity }, (_, index) => renderUnit(part, index))}
            </div>
            {captionsVisible && <div className="preparation-caption">
              <p className="preparation-name">{part.name}</p>
              {part.sizeLabel && <p className="preparation-size">{part.sizeLabel}</p>}
            </div>}
          </article>;
        })}
      </div>}
    </div>
  );
}
