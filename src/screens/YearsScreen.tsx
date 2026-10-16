import { LegoDecor } from "../components/Decorations";
import { ScreenHeader } from "../components/ScreenHeader";
import type { ScreenVisibilityProps } from "../presentation/types";

type YearsScreenProps = ScreenVisibilityProps & {
  onBack: () => void;
  onHome: () => void;
  onSelectYear: (year: number) => void;
};

const years = [1, 2, 3, 4, 5, 6];

export function YearsScreen({
  active,
  hidden,
  onBack,
  onHome,
  onSelectYear,
}: YearsScreenProps) {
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
      <div className="year-grid rebuilt-grid">
        {years.map((year) => (
          <button
            key={year}
            className="mock-button year-button"
            type="button"
            onClick={() => onSelectYear(year)}
          >
            {year}º ANO
          </button>
        ))}
      </div>
    </section>
  );
}
