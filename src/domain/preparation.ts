import type { PreparationPart } from "./models";

export interface PreparationState {
  groupIndex: number;
  checkedUnitIds: ReadonlySet<string>;
  completionVersion: number;
}

export type PreparationAction =
  | { type: "toggle"; unitId: string }
  | { type: "next" }
  | { type: "previous" }
  | { type: "restore"; groupIndex: number; checkedUnitIds: readonly string[] }
  | { type: "reset" };

export function createPreparationState(): PreparationState {
  return { groupIndex: 0, checkedUnitIds: new Set(), completionVersion: 0 };
}

export function groupPreparationParts<TPart extends PreparationPart>(
  parts: readonly TPart[],
): TPart[][] {
  const families = new Map<string, TPart[]>();
  const partIds = new Set<string>();
  for (const part of parts) {
    if (!Number.isInteger(part.quantity) || part.quantity < 1) {
      throw new Error(`A quantidade de ${part.id} deve ser um inteiro positivo.`);
    }
    if (!part.family.trim() || partIds.has(part.id)) {
      throw new Error(`Verifique a família e o identificador de ${part.id}.`);
    }
    partIds.add(part.id);
    const group = families.get(part.family) ?? [];
    group.push(part);
    families.set(part.family, group);
  }
  return [...families.values()];
}

export function getPreparationUnitId(partId: string, index: number): string {
  return `${partId}:${index}`;
}

export function getGroupUnitIds(group: readonly PreparationPart[]): string[] {
  return group.flatMap((part) =>
    Array.from({ length: part.quantity }, (_, index) => getPreparationUnitId(part.id, index)),
  );
}

export function isPreparationGroupComplete(
  group: readonly PreparationPart[],
  checkedUnitIds: ReadonlySet<string>,
): boolean {
  return group.length > 0 && getGroupUnitIds(group).every((id) => checkedUnitIds.has(id));
}

export function updatePreparationState(
  state: PreparationState,
  action: PreparationAction,
  groups: readonly (readonly PreparationPart[])[],
  requireConfirmation: boolean,
): PreparationState {
  const group = groups[state.groupIndex] ?? [];

  switch (action.type) {
    case "toggle": {
      if (!getGroupUnitIds(group).includes(action.unitId)) return state;
      const checkedUnitIds = new Set(state.checkedUnitIds);
      if (checkedUnitIds.has(action.unitId)) checkedUnitIds.delete(action.unitId);
      else checkedUnitIds.add(action.unitId);
      const justCompleted = !isPreparationGroupComplete(group, state.checkedUnitIds)
        && isPreparationGroupComplete(group, checkedUnitIds);
      return {
        ...state,
        checkedUnitIds,
        completionVersion: (state.completionVersion ?? 0) + (justCompleted ? 1 : 0),
      };
    }
    case "next":
      if (group.length === 0) return state;
      if (requireConfirmation && !isPreparationGroupComplete(group, state.checkedUnitIds)) return state;
      return { ...state, groupIndex: Math.min(state.groupIndex + 1, groups.length - 1) };
    case "previous":
      return { ...state, groupIndex: Math.max(0, state.groupIndex - 1) };
    case "reset":
      return createPreparationState();
    case "restore": {
      const validIds = new Set(groups.flatMap(getGroupUnitIds));
      return {
        groupIndex: Math.max(0, Math.min(action.groupIndex, Math.max(0, groups.length - 1))),
        checkedUnitIds: new Set(action.checkedUnitIds.filter((id) => validIds.has(id))),
        completionVersion: 0,
      };
    }
  }
}
