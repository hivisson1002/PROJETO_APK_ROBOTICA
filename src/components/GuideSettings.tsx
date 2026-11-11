import { useEffect, useId, useRef, type ReactNode } from "react";
import { SwipeGestureIcon } from "./SwipeGestureIcon";

type GuideSettingsProps = {
  active: boolean;
  expanded: boolean;
  onExpandedChange: (expanded: boolean) => void;
  gesturesEnabled: boolean;
  captionsVisible: boolean;
  soundEnabled: boolean;
  captionsControls: string;
  onToggleNavigation: () => void;
  onToggleCaptions: () => void;
  onToggleSound: () => void;
  children?: ReactNode;
};

// Reúne os controles existentes, sem alterar as preferências ou a navegação.
export function GuideSettings({ active, expanded, onExpandedChange, gesturesEnabled, captionsVisible,
  soundEnabled, captionsControls, onToggleNavigation, onToggleCaptions, onToggleSound, children }: GuideSettingsProps) {
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const settingsLabel = expanded ? "FECHAR CONFIGURAÇÕES" : "ABRIR CONFIGURAÇÕES";
  const captionsLabel = captionsVisible ? "OCULTAR LEGENDAS" : "MOSTRAR LEGENDAS";
  const navigationLabel = gesturesEnabled
    ? "USAR SOMENTE BOTÕES" : "ATIVAR GESTOS: DESLIZE PARA A ESQUERDA PARA AVANÇAR E PARA A DIREITA PARA VOLTAR";

  useEffect(() => {
    if (!expanded) return;
    if (!active) { onExpandedChange(false); return; }
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) onExpandedChange(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [active, expanded, onExpandedChange]);

  return <div className="guide-controls" ref={root} data-settings-open={expanded}
    onBlur={(event) => {
      if (expanded && !event.currentTarget.contains(event.relatedTarget)) onExpandedChange(false);
    }}
    onKeyDown={(event) => {
      if (event.key === "Escape" && expanded) {
        event.preventDefault();
        event.stopPropagation();
        onExpandedChange(false);
        toggle.current?.focus();
      }
      // As setas do teclado não avançam a montagem enquanto se ajustam os controles.
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") event.stopPropagation();
    }}>
    <button className="settings-button" ref={toggle} type="button" aria-expanded={expanded}
      aria-controls={panelId} aria-label={settingsLabel} title={settingsLabel}
      onClick={() => onExpandedChange(!expanded)}>
      <svg className="settings-icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <g fill="currentColor">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) =>
            <rect key={angle} x="13" y="2" width="6" height="8" rx="1.5" transform={`rotate(${angle} 16 16)`} />)}
          <circle cx="16" cy="16" r="7.5" fill="none" stroke="currentColor" strokeWidth="6" />
        </g>
      </svg>
    </button>
    <div className="guide-settings-panel" id={panelId} role="group" aria-label="CONFIGURAÇÕES DA MONTAGEM"
      aria-hidden={!expanded} inert={!expanded}>
      <button className="navigation-mode-button" type="button" aria-pressed={gesturesEnabled}
        aria-label={navigationLabel} title={navigationLabel} onClick={onToggleNavigation}>
        <SwipeGestureIcon filled />
      </button>
      <button className="captions-button" type="button" aria-pressed={captionsVisible}
        aria-label={captionsLabel} title={captionsLabel} aria-controls={captionsControls} onClick={onToggleCaptions}>
        <span aria-hidden="true" className={captionsVisible ? "" : "captions-off"}>AA</span>
      </button>
      <button className="sound-button" type="button" aria-pressed={soundEnabled}
        aria-label={soundEnabled ? "Desativar sons" : "Ativar sons"} onClick={onToggleSound}>
        {soundEnabled ? "🔊" : "🔇"}
      </button>
    </div>
    {children}
  </div>;
}
