import { LegoDecor } from "../components/Decorations";
import type { ScreenVisibilityProps } from "../presentation/types";

type HomeScreenProps = ScreenVisibilityProps & {
  onStart: () => void;
};

export function HomeScreen({ active, hidden, onStart }: HomeScreenProps) {
  return (
    <section
      className={`screen mockup-screen rebuild-home ${active ? "active" : ""}`}
      data-screen="home"
      aria-labelledby="home-title"
      hidden={hidden}
    >
      <LegoDecor variant="vivid" />
      <h1 className="sr-only" id="home-title">
        Montagem Guiada
      </h1>
      <div className="home-center">
        <img
          className="hero-logo-image"
          src="/assets/ilustracoes/logo-robo-hd.png"
          alt="Robô cercado por peças de quebra-cabeça coloridas"
        />
        <button className="mock-button start-button" type="button" onClick={onStart}>
          INICIAR
        </button>
      </div>
    </section>
  );
}
