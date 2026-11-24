import type { ScreenVisibilityProps } from "../presentation/types";

type AssemblyExitScreenProps = ScreenVisibilityProps & {
  onContinue: () => void;
  onExit: () => void;
};

// Sem contagem regressiva: sair da atividade exige uma escolha explícita.
export function AssemblyExitScreen({ active, hidden, onContinue, onExit }: AssemblyExitScreenProps) {
  return <section className={`screen assembly-exit-screen ${active ? "active" : ""}`}
    data-screen="assembly-exit" role="dialog" aria-modal="true" aria-labelledby="assembly-exit-title"
    aria-describedby="assembly-exit-warning" hidden={hidden}
    onKeyDown={(event) => {
      if (!active || hidden) return;
      if (event.key === "Escape") {
        event.preventDefault();
        onContinue();
      }
      if (event.key === "Tab") {
        const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not([disabled])");
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && event.target === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && event.target === last) { event.preventDefault(); first?.focus(); }
      }
    }}>
    <div className="assembly-exit-card">
      <svg className="assembly-exit-illustration" viewBox="0 0 120 100" aria-hidden="true" focusable="false">
        <rect x="48" y="10" width="52" height="80" rx="8" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="4" />
        <path d="M46 50H14M28 35L13 50L28 65" fill="none" stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="87" cy="50" r="4" fill="var(--ink)" />
      </svg>
      <h1 id="assembly-exit-title">SAIR DA MONTAGEM?</h1>
      <p id="assembly-exit-warning">SEU PROGRESSO SERÁ GUARDADO PARA CONTINUAR DEPOIS.</p>
      <div className="assembly-exit-actions">
        <button className="primary" type="button" disabled={!active || hidden} onClick={onContinue}>
          CONTINUAR MONTAGEM
        </button>
        <button className="secondary" type="button" disabled={!active || hidden} onClick={onExit}>
          SAIR
        </button>
      </div>
    </div>
  </section>;
}
