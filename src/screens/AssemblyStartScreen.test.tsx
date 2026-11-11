import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AssemblyStartScreen } from "./AssemblyStartScreen";

describe("aviso de início da montagem", () => {
  it("mostra a mudança de atividade e um botão disponível para começar", () => {
    const html = renderToStaticMarkup(<AssemblyStartScreen active hidden={false} captionsVisible onStart={() => {}} />);
    expect(html).toContain('data-screen="assembly-start"');
    expect(html).toContain('role="dialog" aria-modal="true"');
    expect(html).toContain('aria-labelledby="assembly-start-title"');
    expect(html).toContain("VAMOS MONTAR!");
    expect(html).toContain("AGORA, ENCAIXE AS PEÇAS.");
    expect(html).toContain('class="assembly-start-illustration"');
    expect(html).toContain('class="primary assembly-start-continue" type="button"');
    expect(html).toContain("COMEÇAR");
    expect(html).not.toContain("disabled");
    expect(html).not.toContain("step-timeline");
    expect(html).not.toContain("preparation-checklist");
  });

  it("mantém o aviso e a ação ao ocultar legendas, retirando apenas a frase auxiliar", () => {
    const html = renderToStaticMarkup(<AssemblyStartScreen active hidden={false} captionsVisible={false} onStart={() => {}} />);
    expect(html).toContain("VAMOS MONTAR!");
    expect(html).toContain("COMEÇAR");
    expect(html).toContain("assembly-start-illustration");
    expect(html).not.toContain("AGORA, ENCAIXE AS PEÇAS.");
  });

  it.each([[false, false], [false, true], [true, true]])("protege a ação com active=%s e hidden=%s", (active, hidden) => {
    const html = renderToStaticMarkup(<AssemblyStartScreen active={active} hidden={hidden} captionsVisible onStart={() => {}} />);
    expect(html).toContain('type="button" disabled=""');
  });
});
