import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getProject } from "../data/catalogo";
import { ProjectPreview } from "./ProjectPreview";

describe("referência visual compartilhada da montagem", () => {
  it("usa uma imagem própria sem fundo de ilustração e com nome acessível", () => {
    const project = getProject("color");
    const html = renderToStaticMarkup(<ProjectPreview project={project} className="mode-robot" />);
    expect(html).toContain('class="mode-robot project-preview-image"');
    expect(html).toContain(`src="${project.previewImage}"`);
    expect(html).toContain('alt="MODELO DA MONTAGEM DISCO DE NEWTON"');
    expect(html).not.toContain("background-position");
  });

});
