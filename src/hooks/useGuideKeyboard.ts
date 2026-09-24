import { useEffect } from "react";

type GuideKeyboardOptions = {
  enabled: boolean;
  canGoPrevious: boolean;
  onNext: () => void;
  onPrevious: () => void;
};

export function useGuideKeyboard({
  enabled,
  canGoPrevious,
  onNext,
  onPrevious,
}: GuideKeyboardOptions) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyboard = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        onNext();
      }

      if (event.key === "ArrowLeft" && canGoPrevious) {
        event.preventDefault();
        onPrevious();
      }
    };

    document.addEventListener("keydown", handleKeyboard);
    return () => document.removeEventListener("keydown", handleKeyboard);
  }, [canGoPrevious, enabled, onNext, onPrevious]);
}
