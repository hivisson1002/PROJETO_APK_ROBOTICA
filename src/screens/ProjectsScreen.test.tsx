import { existsSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import montagemDeTeste from "../data/__fixtures__/montagem-de-teste";
import { CATALOGO, criarCatalogo, getProjectsForYear, getSteps } from "../data/catalogo";
import { ProjectsScreen } from "./ProjectsScreen";

const publicationNotice = "MONTAGENS INDISPONÍVEIS NA VERSÃO PÚBLICA POR QUESTÕES DE DIREITOS AUTORAIS.";

describe("escolha da montagem", () => {
  it("reutiliza a imagem do último passo atualizado do Disco de Newton", () => {
    const finalImage = getSteps("color", 1).at(-1)!.image;
    const projects = getProjectsForYear(3);
    const html = renderToStaticMarkup(<ProjectsScreen active hidden={false} year={3} projects={projects}
      onBack={() => {}} onHome={() => {}} onSelectProject={() => {}} />);
    const buttons = html.match(/<button[^>]*class="mock-button project-card"[\s\S]*?<\/button>/g)!;
    const colorButton = buttons.find((button) => button.includes("Disco de Newton"))!;
    expect(colorButton).toContain(`src="${finalImage}"`);
    expect(colorButton).toContain('class="robot-art project-preview-image"');
    expect(colorButton).toContain('alt=""');
    expect(colorButton).not.toContain("disabled");
  });

  it("mostra o Disco de Newton primeiro e as três prévias indisponíveis do 3º ano", () => {
    const html = renderToStaticMarkup(<ProjectsScreen active hidden={false} year={3}
      projects={getProjectsForYear(3)} onBack={() => {}} onHome={() => {}} onSelectProject={() => {}} />);
    const cards = html.match(/<button[^>]*class="mock-button project-card"[\s\S]*?<\/button>/g)!;

    expect(existsSync(new URL("../../public/assets/ilustracoes/modelos-robotica-hd.webp", import.meta.url))).toBe(true);
    expect(cards).toHaveLength(4);
    expect(cards[0]).toContain("Disco de Newton");
    const unpublishedPreviews = [
      ["Escavadeira", "background-position:0 0"],
      ["Colheitadeira", "background-position:100% 0;clip-path:inset(0 0 5% 0)"],
      ["Transportando", "background-position:0 100%;clip-path:inset(5% 0 0 0)"],
    ];
    for (const [index, [name, style]] of unpublishedPreviews.entries()) {
      expect(cards[index + 1]).toContain(`<strong>${name}</strong><span>Indisponível</span>`);
      expect(cards[index + 1]).toContain('aria-haspopup="dialog"');
      expect(cards[index + 1]).toContain(`class="robot-art project-preview-sprite" style="${style}"`);
    }
    expect(html).toContain(`id="publication-notice">${publicationNotice}`);
  });

  it.each([1, 2, 4, 5, 6, 7, 8, 9])("informa a indisponibilidade para o %iº ano sem montagens publicadas", (year) => {
    const html = renderToStaticMarkup(<ProjectsScreen active hidden={false} year={year} projects={getProjectsForYear(year)}
      onBack={() => {}} onHome={() => {}} onSelectProject={() => {}} />);
    expect(html).toContain(`role="status">${publicationNotice}`);
    expect(html).not.toContain('class="mock-button project-card"');
  });

  it("mostra o descritor novo no 6º ano sem mudar a tela", () => {
    const { getProjectsForYear } = criarCatalogo([...CATALOGO, montagemDeTeste]);
    const html = renderToStaticMarkup(<ProjectsScreen active hidden={false} year={6} projects={getProjectsForYear(6)}
      onBack={() => {}} onHome={() => {}} onSelectProject={() => {}} />);
    expect(html).toContain(montagemDeTeste.nome);
    expect(html).not.toContain("Disco de Newton");
  });
});
