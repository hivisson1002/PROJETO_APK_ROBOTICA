import type { CSSProperties } from "react";

// Os dois contornos usam os mesmos comandos para interpolar a abertura dos dedos.
const closedHand = "M44 61L35 40C31 31 42 26 47 35L56 48C56 37 68 37 68 48L68 52C68 41 80 41 80 52L80 57C80 46 92 46 92 57L92 72C92 88 80 98 64 98C50 98 40 90 33 78L27 58C22 50 31 44 37 51L39 62C41 65 44 65 44 61Z";
const openHand = "M44 61L44 20C44 11 56 11 56 20L56 48C56 37 68 37 68 48L68 52C68 41 80 41 80 52L80 57C80 46 92 46 92 57L92 72C92 88 80 98 64 98C50 98 40 90 33 78L15 61C10 53 19 47 25 54L39 66C41 69 44 66 44 61Z";

// Uma mão abre polegar e indicador sem ampliar a peça ou bloquear a interação.
export function PinchGestureHint({ captionsVisible, durationMs }: { captionsVisible: boolean; durationMs: number }) {
  return <div className="assembly-zoom-hint" aria-hidden="true"
    style={{
      "--pinch-hint-duration": `${durationMs}ms`,
      "--pinch-hand-closed": `path("${closedHand}")`,
      "--pinch-hand-open": `path("${openHand}")`,
    } as CSSProperties}>
    <svg viewBox="0 0 112 104" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <path className="pinch-hint-hand" d={openHand} />
        <path className="pinch-hint-upper-arrow" d="M62 14L70 6M62 6H70V14" />
        <path className="pinch-hint-lower-arrow" d="M17 69L9 77M9 69V77H17" />
      </g>
    </svg>
    {captionsVisible && <span>AFASTE DOIS DEDOS PARA AMPLIAR</span>}
  </div>;
}
