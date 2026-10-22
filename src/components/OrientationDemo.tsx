import { useState, type ReactNode } from "react";
import type { OrientationDemonstration } from "../presentation/types";

type OrientationDemoProps = {
  demonstration: OrientationDemonstration;
  active: boolean;
  captionsVisible: boolean;
  result?: ReactNode;
};

// Mantém o giro original. Quando há um encaixe no mesmo passo, mostra seu
// resultado depois do giro; repetir reinicia a demonstração, não a navegação.
export function OrientationDemo({ demonstration, active, captionsVisible, result }: OrientationDemoProps) {
  const [replay, setReplay] = useState(0);
  const [loadedImages, setLoadedImages] = useState(0);
  const ready = loadedImages === 3;
  if (!active) return null;

  return (
    <div className="orientation-demo" aria-busy={!ready}>
      <div key={replay} className={`orientation-demo-sequence${result ? " has-result" : ""} ${ready ? "is-ready" : "is-loading"}`}>
        <div className="orientation-demo-frames">
          <div className="orientation-captions" hidden={!captionsVisible} aria-hidden="true">
            <span className="orientation-caption-before">{demonstration.beforeCaption}</span>
            <span className="orientation-caption-turn">GIRE O CONJUNTO</span>
            <span className="orientation-caption-after">{demonstration.afterCaption}</span>
          </div>
          <div className="orientation-rotation-area">
            <div className={`orientation-rotor${demonstration.rotation === "flip" ? " orientation-flip" : ""}`}>
              <img className="orientation-image-before" src={demonstration.before}
                alt={demonstration.beforeAlt} draggable={false}
                onLoad={() => setLoadedImages((images) => images | 1)} />
              <img className="orientation-image-after" src={demonstration.after}
                alt={demonstration.afterAlt} draggable={false}
                onLoad={() => setLoadedImages((images) => images | 2)} />
            </div>
          </div>
        </div>
        {result && <div className="orientation-demo-result">{result}</div>}
      </div>
      <button className="orientation-replay" type="button" onClick={() => setReplay((value) => value + 1)}
        disabled={!ready}
        aria-label="REPETIR A DEMONSTRAÇÃO DA VIRADA" title="REPETIR A DEMONSTRAÇÃO DA VIRADA">
        <span aria-hidden="true">↻</span>
      </button>
    </div>
  );
}
