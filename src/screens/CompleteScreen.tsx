import type { ScreenVisibilityProps } from "../presentation/types";

type CompleteScreenProps = ScreenVisibilityProps & {
  projectName: string;
  onRestart: () => void;
  onChooseProject: () => void;
};

export function CompleteScreen({
  active,
  hidden,
  projectName,
  onRestart,
  onChooseProject,
}: CompleteScreenProps) {
  return (
    <section
      className={`screen complete-screen ${active ? "active" : ""}`}
      data-screen="complete"
      aria-labelledby="complete-title"
      hidden={hidden}
    >
      <div className="confetti" aria-hidden="true">
        ✦ &nbsp; ● &nbsp; ★ &nbsp; ● &nbsp; ✦
      </div>
      <div className="trophy" aria-hidden="true">
        🏆
      </div>
      <p className="eyebrow">MONTAGEM FINALIZADA</p>
      <h1 id="complete-title">Parabéns!</h1>
      <p>
        Você concluiu a <strong>{projectName}</strong>.
      </p>
      <div className="complete-progress">
        <span />
      </div>
      <div className="complete-actions">
        <button className="primary" type="button" onClick={onRestart}>
          VER NOVAMENTE
        </button>
        <button className="secondary" type="button" onClick={onChooseProject}>
          OUTRA MONTAGEM
        </button>
      </div>
    </section>
  );
}
