import type { CSSProperties } from "react";

// Dica compacta original: dois pontos se afastam sem mover a montagem.
export function PinchGestureHint({ captionsVisible, durationMs }: { captionsVisible: boolean; durationMs: number }) {
  return <div className="assembly-zoom-hint" aria-hidden="true"
    style={{ "--pinch-hint-duration": `${durationMs}ms` } as CSSProperties}>
    <svg viewBox="0 0 72 40" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 20H5M10 15L5 20L10 25M57 20H67M62 15L67 20L62 25" />
        <g className="pinch-hint-left"><circle cx="27" cy="20" r="5" /><circle cx="27" cy="20" r="9" opacity=".25" /></g>
        <g className="pinch-hint-right"><circle cx="45" cy="20" r="5" /><circle cx="45" cy="20" r="9" opacity=".25" /></g>
      </g>
    </svg>
    {captionsVisible && <span>AFASTE DOIS DEDOS PARA AMPLIAR</span>}
  </div>;
}
