import { useRef, useState, type UIEvent } from "react";
import { LegoDecor } from "../components/Decorations";
import { ScreenHeader } from "../components/ScreenHeader";
import type { ScreenVisibilityProps } from "../presentation/types";

type YearsScreenProps = ScreenVisibilityProps & {
  onBack: () => void;
  onHome: () => void;
  onSelectYear: (year: number) => void;
};

const years = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export function YearsScreen({
  active,
  hidden,
  onBack,
  onHome,
  onSelectYear,
}: YearsScreenProps) {
  const yearGrid = useRef<HTMLDivElement>(null);
  const seventhYear = useRef<HTMLButtonElement>(null);
  const [scrollHint, setScrollHint] = useState<"animated" | "still" | "hidden">("animated");

  function updateScrollHint({ currentTarget: grid }: UIEvent<HTMLDivElement>) {
    const hasMoreBelow = grid.scrollTop + grid.clientHeight < grid.scrollHeight - 1;
    setScrollHint(hasMoreBelow ? "still" : "hidden");
  }

  function showMoreYears() {
    const grid = yearGrid.current;
    if (!grid) return;
    grid.scrollTop = grid.scrollHeight;
    seventhYear.current?.focus({ preventScroll: true });
  }

  return (
    <section
      className={`screen mockup-screen rebuild-years ${active ? "active" : ""}`}
      data-screen="years"
      aria-labelledby="years-title"
      hidden={hidden}
    >
      <LegoDecor variant="pastel" />
      <ScreenHeader
        title="De qual ano você é?"
        titleId="years-title"
        backLabel="Voltar para o início"
        onBack={onBack}
        onHome={onHome}
      />
      <div id="year-options" className="year-grid rebuilt-grid" ref={yearGrid} onScroll={updateScrollHint}>
        {years.map((year) => (
          <button
            key={year}
            ref={year === 7 ? seventhYear : undefined}
            className="mock-button year-button"
            type="button"
            onClick={() => onSelectYear(year)}
          >
            {year}º ANO
          </button>
        ))}
      </div>
      {scrollHint !== "hidden" && ["start", "end"].map((side) => (
        <button
          key={side}
          className={`year-scroll-cue year-scroll-cue-${side}${scrollHint === "animated" ? " is-animated" : ""}`}
          type="button"
          aria-label="Ver 7º, 8º e 9º anos"
          aria-controls="year-options"
          onClick={showMoreYears}
        >
          <span aria-hidden="true" />
        </button>
      ))}
    </section>
  );
}
