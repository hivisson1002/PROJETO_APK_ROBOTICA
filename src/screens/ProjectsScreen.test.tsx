import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import montagemDeTeste from "../data/__fixtures__/montagem-de-teste";
import { CATALOGO, criarCatalogo, getProjectsForYear, getSteps } from "../data/catalogo";
import { ProjectsScreen } from "./ProjectsScreen";

describe("imagem na escolha da montagem", () => {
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

  it("informa que não há montagens para um ano sem cadastro", () => {
    const html = renderToStaticMarkup(<ProjectsScreen active hidden={false} year={1} projects={[]}
      onBack={() => {}} onHome={() => {}} onSelectProject={() => {}} />);
    expect(html).toContain('role="status">AINDA NÃO HÁ MONTAGENS PARA ESTE ANO');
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
