import { useCallback, useEffect, useMemo, useReducer, useRef } from "react";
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
  onGroupComplete: () => void,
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
  const notifiedCompletion = useRef(0);

  useEffect(() => {
    const isNewCompletion = completionVersion > notifiedCompletion.current;
    notifiedCompletion.current = completionVersion;
    if (isNewCompletion) onGroupComplete();
  }, [completionVersion, onGroupComplete]);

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

  return {
    group,
    groupIndex,
    groupCount: groups.length,
    checkedUnitIds,
    onToggleUnit,
    groupComplete,
    nextGroup,
    previousGroup,
    reset,
  };
}
