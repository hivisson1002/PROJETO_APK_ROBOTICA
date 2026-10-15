import { getGroupUnitIds, getPreparationUnitId } from "../domain/preparation";
import type { PreparationChecklistModel } from "../types";
import { PreparationPartImage } from "./PreparationPartImage";

type PreparationChecklistProps = PreparationChecklistModel & { captionsVisible?: boolean };

export function PreparationChecklist({ group, checkedUnitIds, onToggleUnit, captionsVisible = true }: PreparationChecklistProps) {
  const unitIds = getGroupUnitIds(group);
  const checkedCount = unitIds.filter((id) => checkedUnitIds.has(id)).length;
  const singleUnitsOnly = group.every((part) => part.quantity === 1);

  return (
    <div className="preparation-checklist" id="preparation-checklist">
      <p className="preparation-status" role="status">
        {checkedCount} DE {unitIds.length} PEÇAS LOCALIZADAS
      </p>
      <div className={`preparation-grid ${singleUnitsOnly ? "single-units" : ""} ${group.length > 4 ? "many-types" : ""}`}>
        {group.map((part) => (
          <article className={`preparation-part ${part.quantity > 2 ? "has-many-units" : ""}`} key={part.id}>
            <div className="preparation-units">
              {Array.from({ length: part.quantity }, (_, index) => {
                const unitId = getPreparationUnitId(part.id, index);
                const checked = checkedUnitIds.has(unitId);
                return (
                  <label className={`preparation-unit ${checked ? "is-checked" : ""}`} key={unitId}>
                    <PreparationPartImage image={part.image} />
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleUnit(unitId)}
                      aria-label={`${part.name}${part.sizeLabel ? `, ${part.sizeLabel}` : ""}, unidade ${index + 1} de ${part.quantity}`}
                    />
                  </label>
                );
              })}
            </div>
            {captionsVisible && <div className="preparation-caption">
              <p className="preparation-name">{part.name}</p>
              {part.sizeLabel && <p className="preparation-size">{part.sizeLabel}</p>}
            </div>}
          </article>
        ))}
      </div>
    </div>
  );
}
