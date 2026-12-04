import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import montagemDeTeste from "../data/__fixtures__/montagem-de-teste";
import { CATALOGO, criarCatalogo, getProjectsForYear, getSteps } from "../data/catalogo";
import { ProjectsScreen } from "./ProjectsScreen";

describe("escolha da montagem", () => {
  it("reutiliza a imagem do último passo atualizado do Disco de Newton", () => {
    const finalImage = getSteps("color", 1).at(-1)!.image;
    const projects = getProjectsForYear(3);
    const html = renderToStaticMarkup(<ProjectsScreen active hidden={false} year={3} projects={projects}
      onBack={() => {}} onHome={() => {}} onSelectProject={() => {}} />);
    const buttons = html.match(/<button[^>]*class="mock-button project-card"[\s\S]*?<\/button>/g)!;
    expect(buttons).toHaveLength(projects.length);
    const colorButton = buttons.find((button) => button.includes("Disco de Newton"))!;
    expect(colorButton).toContain(`src="${finalImage}"`);
    expect(colorButton).toContain('class="robot-art project-preview-image"');
    expect(colorButton).toContain('alt=""');
    expect(colorButton).not.toContain("disabled");
  });

  it("mostra primeiro o Disco de Newton e indica as três montagens indisponíveis do 3º ano", () => {
    const html = renderToStaticMarkup(<ProjectsScreen active hidden={false} year={3}
      projects={getProjectsForYear(3)} onBack={() => {}} onHome={() => {}} onSelectProject={() => {}} />);
    const cards = html.match(/<button[^>]*class="mock-button project-card[^\"]*"[\s\S]*?<\/button>/g)!;

    expect(cards).toHaveLength(4);
    expect(cards[0]).toContain("Disco de Newton");
    const unpublishedNames = ["Escavadeira", "Colheitadeira", "Transportando"];
    for (const [index, name] of unpublishedNames.entries()) {
      expect(cards[index + 1]).toContain(name);
      expect(cards[index + 1]).toContain('aria-haspopup="dialog"');
      expect(cards[index + 1]).not.toContain("<img");
    }
    expect(html).toContain('id="publication-notice">MONTAGENS INDISPONÍVEIS NA VERSÃO PÚBLICA: SEM AUTORIZAÇÃO PARA PUBLICAÇÃO');
  });

  it.each([1, 2, 4, 5, 6, 7, 8, 9])("informa a indisponibilidade para o %iº ano sem montagens publicadas", (year) => {
    const html = renderToStaticMarkup(<ProjectsScreen active hidden={false} year={year} projects={getProjectsForYear(year)}
      onBack={() => {}} onHome={() => {}} onSelectProject={() => {}} />);
    expect(html).toContain('role="status">MONTAGENS INDISPONÍVEIS NA VERSÃO PÚBLICA: SEM AUTORIZAÇÃO PARA PUBLICAÇÃO');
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
