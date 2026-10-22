import { SwipeGestureIcon } from "./SwipeGestureIcon";

// O fim da animação remove apenas a dica; não bloqueia nem troca os passos.
export function SwipeGestureHint({ captionsVisible, onDismiss }: { captionsVisible: boolean; onDismiss: () => void }) {
  return <div className="swipe-gesture-hint" aria-hidden="true"
    onAnimationEnd={(event) => { if (event.target === event.currentTarget) onDismiss(); }}>
    <SwipeGestureIcon />
    {captionsVisible && <span>DESLIZE PARA OS LADOS</span>}
  </div>;
}
