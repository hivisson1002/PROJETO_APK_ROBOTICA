import { useCallback, useMemo, useReducer } from "react";
import {
  createPreparationState,
  groupPreparationParts,
  isPreparationGroupComplete,
  updatePreparationState,
  type PreparationAction,
  type PreparationState,
} from "../domain/preparation";
import type { PreparationPart } from "../presentation/types";

export function usePreparationChecklist(
  parts: readonly PreparationPart[],
  requireConfirmation: boolean,
) {
  const groups = useMemo(() => groupPreparationParts(parts), [parts]);
  const [{ groupIndex, checkedUnitIds, completionVersion = 0 }, dispatch] = useReducer(
    (state: PreparationState, action: PreparationAction) =>
      updatePreparationState(state, action, groups, requireConfirmation),
    undefined,
    createPreparationState,
  );
  const group = groups[groupIndex] ?? [];
  const groupComplete = isPreparationGroupComplete(group, checkedUnitIds);

  const onToggleUnit = useCallback((unitId: string) => {
    dispatch({ type: "toggle", unitId });
  }, []);

  const nextGroup = useCallback(() => {
    dispatch({ type: "next" });
  }, []);

  const previousGroup = useCallback(() => {
    dispatch({ type: "previous" });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: "reset" });
  }, []);

  const restore = useCallback((groupIndex: number, checkedUnitIds: readonly string[]) => {
    dispatch({ type: "restore", groupIndex, checkedUnitIds });
  }, []);

  return {
    group,
    groupIndex,
    groupCount: groups.length,
    checkedUnitIds,
    onToggleUnit,
    groupComplete,
    completionVersion,
    nextGroup,
    previousGroup,
    reset,
    restore,
  };
}
