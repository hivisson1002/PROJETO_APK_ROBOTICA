import type { Session } from "../application/sessionRepository";
import { calculateStepProgress } from "../domain/progress";
import { getSteps } from "../data/projects";

type Props = { session: Session; busy: boolean; onContinue: () => void; onRestart: () => void; onCancel: () => void };

export function ResumeSessionDialog({ session, busy, onContinue, onRestart, onCancel }: Props) {
  const steps = getSteps(session.projectId, session.mode);
  const index = Math.max(0, Math.min(session.stepIndex, steps.length - 1));
  const progress = calculateStepProgress(steps, index);
  const label = progress.isPreview ? "CONTINUAR DA PRÉVIA"
    : progress.isPreparation ? `CONTINUAR DO GRUPO ${session.groupIndex + 1}`
    : `CONTINUAR DO PASSO ${progress.currentAssemblyStep}`;
  return <>
    <div className="guide-dialog-backdrop" aria-hidden="true" />
    <section className="screen assembly-exit-screen active" role="dialog" aria-modal="true" aria-labelledby="resume-title"
      onKeyDown={(event) => {
        if (event.key === "Escape" && !busy) onCancel();
        if (event.key === "Tab") {
          const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not([disabled])");
          if (event.shiftKey && event.target === buttons[0]) { event.preventDefault(); buttons[buttons.length - 1]?.focus(); }
          else if (!event.shiftKey && event.target === buttons[buttons.length - 1]) { event.preventDefault(); buttons[0]?.focus(); }
        }
      }}>
      <div className="assembly-exit-card">
        <h1 id="resume-title">CONTINUAR MONTAGEM?</h1>
        <p>VOCÊ JÁ COMEÇOU ESTA MONTAGEM.</p>
        <div className="assembly-exit-actions">
          <button className="primary" type="button" autoFocus disabled={busy} onClick={onContinue}>{label}</button>
          <button className="secondary" type="button" disabled={busy} onClick={onRestart}>COMEÇAR DE NOVO</button>
          <button className="secondary" type="button" disabled={busy} onClick={onCancel}>VOLTAR</button>
        </div>
      </div>
    </section>
  </>;
}
