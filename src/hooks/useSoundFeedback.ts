import { useCallback, useState } from "react";
import {
  browserPositiveSoundPlayer,
  type SoundPlayer,
} from "../services/audio";

export function useSoundFeedback(
  soundPlayer: SoundPlayer = browserPositiveSoundPlayer,
  initialEnabled = true,
) {
  const [enabled, setEnabled] = useState(initialEnabled);

  const play = useCallback(() => {
    if (enabled) soundPlayer.play();
  }, [enabled, soundPlayer]);

  const toggle = useCallback(() => {
    setEnabled((currentValue) => {
      const nextValue = !currentValue;
      if (nextValue) soundPlayer.play();
      return nextValue;
    });
  }, [soundPlayer]);

  return { enabled, play, toggle };
}
