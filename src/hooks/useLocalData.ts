import { useEffect, useState } from "react";
import { defaultSettings, type LocalDataRepository, type Settings } from "../application/localData";

export function useLocalData(repository: LocalDataRepository) {
  const [data, setData] = useState<{ settings: Settings; revision: number } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let disposed = false;
    let loaded = false;
    let expiresAt: number | null = null;
    let timer: number | undefined;

    function refresh(recordActivity: boolean) {
      void repository.checkActivity(Date.now(), recordActivity).then(async (result) => {
        if (disposed) return;
        expiresAt = result.expiresAt;
        window.clearTimeout(timer);
        if (expiresAt !== null) {
          timer = window.setTimeout(() => refresh(false), Math.max(0, expiresAt - Date.now()));
        }

        if (result.expired) {
          // Remontar a aplicação fecha o guia antigo e restaura as preferências visíveis.
          loaded = true;
          setData((previous) => ({ settings: defaultSettings, revision: (previous?.revision ?? 0) + 1 }));
        } else if (!loaded) {
          const settings = await repository.loadSettings();
          if (disposed || loaded) return;
          loaded = true;
          setData({ settings, revision: 0 });
        }
        setFailed(false);
      }).catch(() => {
        if (!disposed && (!loaded || (expiresAt !== null && Date.now() >= expiresAt))) setFailed(true);
      });
    }

    function onInteraction(event: Event) {
      if (document.hidden) return;
      if (expiresAt !== null && Date.now() >= expiresAt) {
        // A primeira ação após uma suspensão pode chegar antes do temporizador.
        event.preventDefault();
        event.stopImmediatePropagation();
        refresh(true);
      } else if (event.type === "pointerdown" || (event.type === "keydown" && !(event as KeyboardEvent).repeat)
        || (event.type === "click" && (event as MouseEvent).detail === 0)) {
        refresh(true);
      }
    }

    function onVisible() {
      if (!document.hidden) refresh(false);
    }

    refresh(true);
    const events = ["pointerdown", "keydown", "click"];
    for (const event of events) window.addEventListener(event, onInteraction, true);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      for (const event of events) window.removeEventListener(event, onInteraction, true);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [repository]);

  return { data, failed };
}
