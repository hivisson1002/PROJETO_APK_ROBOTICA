import { useEffect, useMemo, useRef, type CSSProperties } from "react";
import { getStepTimelineItems, getTimelineScrollLeft, TIMELINE_VISIBLE_ITEMS } from "../presentation/stepTimeline";
import type { Step } from "../presentation/types";
import { StepThumbnail } from "./StepThumbnail";

type StepTimelineProps = {
  steps: readonly Step[];
  stepIndex: number;
  projectIcon: string;
  active: boolean;
  captionsVisible: boolean;
  disabled?: boolean;
  onSelectStep: (stepIndex: number) => void;
};

export function StepTimeline({ steps, stepIndex, projectIcon, active, captionsVisible, disabled = false, onSelectStep }: StepTimelineProps) {
  const items = useMemo(() => getStepTimelineItems(steps), [steps]);
  const current = items.find((item) => item.stepIndex === stepIndex);
  const listRef = useRef<HTMLOListElement>(null);
  const currentRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const item = currentRef.current;
    if (!active || !list || !item || !current) return;
    const reveal = (smooth: boolean) => {
      const left = getTimelineScrollLeft({
        scrollLeft: list.scrollLeft, viewportWidth: list.clientWidth,
        contentWidth: list.scrollWidth, itemLeft: item.offsetLeft, itemWidth: item.offsetWidth,
        stepNumber: current.number,
      });
      if (Math.abs(left - list.scrollLeft) < 1) return;
      const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
      list.scrollTo({ left, behavior: smooth && !reducedMotion ? "smooth" : "auto" });
    };
    reveal(true);
    let previousWidth = list.clientWidth;
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => {
      if (list.clientWidth === previousWidth) return;
      previousWidth = list.clientWidth;
      reveal(false);
    }) : undefined;
    observer?.observe(list);
    return () => observer?.disconnect();
  }, [active, stepIndex, items]);

  if (!current) return null;

  return (
    <section className="step-timeline" aria-label={`Acompanhamento da montagem. Passo ${current.number} de ${items.length}`}>
      <div className="step-timeline-heading">
        <p aria-hidden="true"><span hidden={!captionsVisible}>PASSO </span><strong>{current.number}</strong>{captionsVisible ? " DE " : " / "}{items.length}</p>
        <progress className="step-timeline-progress" value={current.number} max={items.length}
          aria-label="POSIÇÃO NA MONTAGEM" aria-valuetext={`PASSO ${current.number} DE ${items.length}`} />
      </div>
      <ol className="step-timeline-list" ref={listRef} tabIndex={0}
        style={{ "--timeline-visible-items": TIMELINE_VISIBLE_ITEMS } as CSSProperties}
        aria-label="Miniaturas dos passos. Deslize para os lados e toque em uma imagem para abrir o passo."
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") event.stopPropagation();
        }}>
        {items.map(({ step, stepIndex: index, number }) => (
          <li className="step-timeline-item" key={index}
            ref={index === stepIndex ? currentRef : undefined}
            data-step-state={index === stepIndex ? "current" : index < stepIndex ? "past" : "upcoming"}>
            <button className="step-timeline-button" type="button"
              aria-current={index === stepIndex ? "step" : undefined}
              aria-label={`IR PARA O PASSO ${number}: ${step.title.toLocaleUpperCase("pt-BR")}`}
              aria-controls="assembly-step-layout"
              disabled={disabled || !active} onClick={() => onSelectStep(index)}>
              <StepThumbnail step={step} projectIcon={projectIcon} />
              <span className="step-timeline-number" aria-hidden="true">{number}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
