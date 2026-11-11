import { useEffect, useMemo } from "react";
import { createAssemblyStartCountdown } from "../presentation/assemblyStart";
import type { ScreenVisibilityProps } from "../presentation/types";

type AssemblyStartScreenProps = ScreenVisibilityProps & {
  captionsVisible: boolean;
  onStart: () => void;
};

export function AssemblyStartScreen({ active, hidden, captionsVisible, onStart }: AssemblyStartScreenProps) {
  const countdown = useMemo(() => createAssemblyStartCountdown(onStart, (callback, delay) => {
    const timer = window.setTimeout(callback, delay);
    return () => window.clearTimeout(timer);
  }), [onStart]);

  useEffect(() => {
    if (active && !hidden) countdown.start();
    return countdown.cancel;
  }, [active, hidden, countdown]);

  return <section className={`screen assembly-start-screen ${active ? "active" : ""}`}
    data-screen="assembly-start" role="dialog" aria-modal="true" aria-labelledby="assembly-start-title" hidden={hidden}>
    <div className="assembly-start-card">
      <svg className="assembly-start-illustration" viewBox="0 0 320 180" aria-hidden="true" focusable="false">
        <g stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round">
          <g fill="#84d7f4">
            <rect x="64" y="112" width="192" height="52" rx="10" />
            <rect x="94" y="98" width="40" height="16" rx="4" />
            <rect x="186" y="98" width="40" height="16" rx="4" />
          </g>
          <g className="assembly-start-piece" fill="var(--yellow)">
            <rect x="88" y="38" width="144" height="44" rx="8" />
            <rect x="106" y="24" width="32" height="16" rx="4" />
            <rect x="182" y="24" width="32" height="16" rx="4" />
          </g>
        </g>
        <path className="assembly-start-arrow" d="M160 84V106M150 96L160 106L170 96"
          fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h1 id="assembly-start-title">VAMOS MONTAR!</h1>
      {captionsVisible && <p>AGORA, ENCAIXE AS PEÇAS.</p>}
      <button className="primary assembly-start-continue" type="button" disabled={!active || hidden}
        onClick={countdown.finish}>
        COMEÇAR <span aria-hidden="true">▶</span>
      </button>
    </div>
  </section>;
}
