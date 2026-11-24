import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getModeOptions, getProject, getSteps } from "../data/catalogo";
import { ModesScreen } from "./ModesScreen";

describe("seleção dos modos", () => {
  it("mostra os totais corretos nos botões do Disco de Newton", () => {
    const totals = [55, 29, 16];
    const html = renderToStaticMarkup(
      <ModesScreen
        active
        hidden={false}
        project={getProject("color")}
        options={getModeOptions("color")}
        onBack={() => {}}
        onHome={() => {}}
        onSelectMode={() => {}}
      />,
    );
    const modeButtons = html.match(/<button[^>]*class="mock-button mode-button"[\s\S]*?<\/button>/g);

    expect(modeButtons).toHaveLength(3);
    totals.forEach((total, index) => {
      expect(modeButtons![index]).toContain(`MODO ${index + 1}`);
      expect(modeButtons![index]).toContain(`${total} PASSOS`);
      expect(modeButtons![index]).toContain(["MAIOR SUPORTE", "SUPORTE INTERMEDIÁRIO", "MENOR SUPORTE"][index]);
    });
    expect(html).not.toMatch(/NÍVEL|NÍVEIS|Nível/);
    expect(html).toContain(`src="${getSteps("color", 1).at(-1)!.image}"`);
    expect(html).toContain('class="mode-robot project-preview-image"');
  });
});
