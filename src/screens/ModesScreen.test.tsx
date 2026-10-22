import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getModeOptions, getSteps, PROJECT_DATA } from "../data/projects";
import { ModesScreen } from "./ModesScreen";

describe("seleção dos modos", () => {
  it.each([
    ["color", [55, 29, 16]],
    ["excavator", [6, 5, 4]],
  ] as const)("mostra os totais corretos nos botões de %s", (projectId, totals) => {
    const html = renderToStaticMarkup(
      <ModesScreen
        active
        hidden={false}
        project={PROJECT_DATA[projectId]}
        options={getModeOptions(projectId)}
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
    if (projectId === "color") {
      expect(html).toContain(`src="${getSteps("color", 1).at(-1)!.image}"`);
      expect(html).toContain('class="mode-robot project-preview-image"');
    }
  });
});
