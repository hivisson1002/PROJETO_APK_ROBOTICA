// Triângulo de continuar (ou confirmação final), sem a seta grande do modo por botões.
export function StepNavigationSymbol({ complete = false }: { complete?: boolean }) {
  return <svg className="step-navigation-symbol" viewBox="0 0 36 36" aria-hidden="true" focusable="false">
    {complete
      ? <path d="M9 18L15 24L28 11" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      : <path d="M12 8L27 18L12 28Z" fill="currentColor" />}
  </svg>;
}
