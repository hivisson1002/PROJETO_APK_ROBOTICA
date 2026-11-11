import { useCallback, useEffect, useRef, useState } from "react";
import type { ScreenName } from "../presentation/types";
import { keepsGuideVisible } from "../presentation/screenNavigation";

const transitionDuration = 180;

export function useScreenNavigation(initialScreen: ScreenName = "home") {
  const [screen, setScreen] = useState<ScreenName>(initialScreen);
  const [active, setActive] = useState(true);
  const [announcement, setAnnouncement] = useState("Tela: Montagem Guiada");
  const transitionTimer = useRef<number | undefined>(undefined);

  const navigate = useCallback(
    (nextScreen: ScreenName) => {
      if (nextScreen === screen) return;

      if (transitionTimer.current !== undefined) {
        window.clearTimeout(transitionTimer.current);
      }

      if (keepsGuideVisible(screen, nextScreen)) {
        setScreen(nextScreen);
        setActive(true);
        return;
      }

      setActive(false);
      transitionTimer.current = window.setTimeout(() => {
        setScreen(nextScreen);
        window.requestAnimationFrame(() => setActive(true));
      }, transitionDuration);
    },
    [screen],
  );

  useEffect(
    () => () => {
      if (transitionTimer.current !== undefined) {
        window.clearTimeout(transitionTimer.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (!active) return;

    const focusTimer = window.setTimeout(() => {
      const currentScreen = document.querySelector<HTMLElement>(
        `.screen[data-screen="${screen}"]`,
      );
      const heading = currentScreen?.querySelector("h1");
      const focusTarget = currentScreen?.querySelector<HTMLElement>(
        "button:not([disabled])",
      );

      setAnnouncement(heading ? `Tela: ${heading.textContent}` : "Nova tela");
      focusTarget?.focus({ preventScroll: true });
    }, 60);

    return () => window.clearTimeout(focusTimer);
  }, [active, screen]);

  const isActive = useCallback(
    (screenName: ScreenName) => screen === screenName && active,
    [active, screen],
  );

  const isHidden = useCallback(
    (screenName: ScreenName) => screen !== screenName,
    [screen],
  );

  return {
    screen,
    active,
    announcement,
    navigate,
    isActive,
    isHidden,
  };
}
