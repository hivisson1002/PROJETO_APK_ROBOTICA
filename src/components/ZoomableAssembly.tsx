import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, ReactNode } from "react";
import { PinchGestureHint } from "./PinchGestureHint";
import { constrainImageZoom, INITIAL_IMAGE_ZOOM, panImageZoom, pinchImageZoom } from "../presentation/imageZoom";
import type { ImageZoom, ZoomPoint } from "../presentation/imageZoom";

type ZoomableAssemblyProps = {
  children: ReactNode;
  active: boolean;
  showGestureHint?: boolean;
  captionsVisible?: boolean;
  ariaLabel?: string;
};

const PINCH_HINT_DURATION_MS = 4500;

// A ampliação é local: não desloca a navegação nem altera os dados da montagem.
export function ZoomableAssembly({ children, active, showGestureHint = false, captionsVisible = true,
  ariaLabel = "AMPLIAÇÃO DA MONTAGEM" }: ZoomableAssemblyProps) {
  const [zoom, setZoom] = useState(INITIAL_IMAGE_ZOOM);
  const [hintVisible, setHintVisible] = useState(showGestureHint && active);
  const currentZoom = useRef(zoom);
  const viewport = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, ZoomPoint>());
  const suppressClick = useRef(false);
  const instructionId = useId();

  function updateZoom(next: ImageZoom) {
    currentZoom.current = next;
    setZoom(next);
  }

  function resetZoom() {
    pointers.current.clear();
    setHintVisible(false);
    updateZoom(INITIAL_IMAGE_ZOOM);
  }

  useEffect(() => {
    setHintVisible(showGestureHint && active);
    if (!showGestureHint || !active) return;
    const timer = window.setTimeout(() => setHintVisible(false), PINCH_HINT_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [showGestureHint, active]);

  useEffect(() => {
    const element = viewport.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      pointers.current.clear();
      const next = constrainImageZoom(currentZoom.current, element.getBoundingClientRect());
      currentZoom.current = next;
      setZoom(next);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!active) {
      pointers.current.clear();
      currentZoom.current = INITIAL_IMAGE_ZOOM;
      setZoom(INITIAL_IMAGE_ZOOM);
    }
  }, [active]);

  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!active || event.button !== 0 || pointers.current.size >= 2
      || (event.target instanceof Element && event.target.closest("button, input, select, textarea, a"))) return;
    suppressClick.current = pointers.current.size > 0 || currentZoom.current.scale > 1;
    setHintVisible(false);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    const previousPoint = pointers.current.get(event.pointerId);
    if (!active || !previousPoint) return;
    const previous = [...pointers.current.values()];
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const bounds = event.currentTarget.getBoundingClientRect();
    if (previous.length === 2) {
      const relative = (point: ZoomPoint): ZoomPoint => ({
        x: point.x - bounds.left - bounds.width / 2, y: point.y - bounds.top - bounds.height / 2,
      });
      const before = previous.map(relative) as [ZoomPoint, ZoomPoint];
      const after = [...pointers.current.values()].map(relative) as [ZoomPoint, ZoomPoint];
      updateZoom(pinchImageZoom(currentZoom.current, before, after, bounds));
    } else if (currentZoom.current.scale > 1) {
      updateZoom(panImageZoom(currentZoom.current, {
        x: event.clientX - previousPoint.x, y: event.clientY - previousPoint.y,
      }, bounds));
    }
  }

  function pointerEnd(event: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId);
  }

  function keyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!active || event.target !== event.currentTarget) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.key === "+" || event.key === "=" || event.key === "-") {
      setHintVisible(false);
      event.preventDefault();
      event.stopPropagation();
      updateZoom(constrainImageZoom({
        ...currentZoom.current, scale: currentZoom.current.scale + (event.key === "-" ? -.25 : .25),
      }, bounds));
    } else if (event.key === "0" || event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      resetZoom();
    }
  }

  return <div ref={viewport} className="assembly-zoom" data-zoomed={zoom.scale > 1}
    role="group" aria-label={ariaLabel} aria-describedby={instructionId}
    tabIndex={active ? 0 : -1} onKeyDown={keyDown}
    onClickCapture={(event) => {
      // A pinça e o arraste não devem marcar uma peça do checklist.
      if (suppressClick.current && !(event.target instanceof Element && event.target.closest("button"))) {
        event.preventDefault();
        event.stopPropagation();
      }
    }}
    onPointerDown={pointerDown} onPointerMove={pointerMove}
    onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd}>
    <span id={instructionId} className="sr-only">
      SE QUISER AMPLIAR, AFASTE DOIS DEDOS SOBRE A IMAGEM. ARRASTE PARA MOVER A IMAGEM AMPLIADA.
      NO TECLADO, USE MAIS, MENOS E ZERO PARA RESTAURAR.
    </span>
    <div className="assembly-zoom-content"
      style={{ transform: `translate(${zoom.x}px, ${zoom.y}px) scale(${zoom.scale})` }}>
      {children}
    </div>
    {hintVisible && active && <PinchGestureHint captionsVisible={captionsVisible} durationMs={PINCH_HINT_DURATION_MS} />}
    {zoom.scale > 1 && <button className="assembly-zoom-reset" type="button"
      aria-label="VOLTAR AO TAMANHO ORIGINAL" title="VOLTAR AO TAMANHO ORIGINAL"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        resetZoom();
      }}>
      <span aria-hidden="true">↺ 1×</span>
    </button>}
  </div>;
}
