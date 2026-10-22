export function TurnArrows({ className }: { className?: string }) {
  return <svg className={className} viewBox="0 0 48 48" fill="none" stroke="currentColor"
    strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d="M8 19A17 17 0 0 1 37 12L41 16M41 7V16H32" />
    <path d="M40 29A17 17 0 0 1 11 36L7 32M7 41V32H16" />
  </svg>;
}
