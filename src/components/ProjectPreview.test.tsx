import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PROJECT_DATA } from "../data/projects";
import { ProjectPreview } from "./ProjectPreview";

describe("referência visual compartilhada da montagem", () => {
  it("usa uma imagem própria sem fundo de ilustração e com nome acessível", () => {
    const html = renderToStaticMarkup(<ProjectPreview project={PROJECT_DATA.color} className="mode-robot" />);
    expect(html).toContain('class="mode-robot project-preview-image"');
    expect(html).toContain(`src="${PROJECT_DATA.color.previewImage}"`);
    expect(html).toContain('alt="MODELO DA MONTAGEM DISCO DE NEWTON"');
    expect(html).not.toContain("background-position");
  });

  it("preserva a ilustração dos projetos sem imagem final cadastrada", () => {
    const html = renderToStaticMarkup(<ProjectPreview project={PROJECT_DATA.excavator} className="mode-robot" />);
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="MODELO DA MONTAGEM ESCAVADEIRA"');
    expect(html).toContain('background-position:0 0');
    expect(html).not.toContain("<img");
  });
});
