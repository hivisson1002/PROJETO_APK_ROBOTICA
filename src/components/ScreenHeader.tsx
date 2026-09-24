import type { ReactNode } from "react";

type ScreenHeaderProps = {
  title: string;
  titleId: string;
  backLabel: string;
  onBack: () => void;
  onHome: () => void;
  children?: ReactNode;
};

export function ScreenHeader({
  title,
  titleId,
  backLabel,
  onBack,
  onHome,
  children,
}: ScreenHeaderProps) {
  return (
    <header className="mock-header">
      <button className="mock-back" type="button" onClick={onBack} aria-label={backLabel}>
        <img src="/assets/icones/botao-voltar-classico.svg" alt="" />
      </button>
      <h1 id={titleId}>{title}</h1>
      <button className="logo-link" type="button" onClick={onHome} aria-label="Ir para o início">
        <img src="/assets/ilustracoes/logo-robo-hd.png" alt="" />
      </button>
      {children}
    </header>
  );
}
