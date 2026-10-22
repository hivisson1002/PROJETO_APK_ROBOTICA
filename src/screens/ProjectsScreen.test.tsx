import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getSteps, PROJECT_DATA } from "../data/projects";
import { ProjectsScreen } from "./ProjectsScreen";

describe("imagem na escolha da montagem", () => {
  it("reutiliza a imagem do último passo atualizado do Disco de Newton", () => {
    const finalImage = getSteps("color", 1).at(-1)!.image;
    expect(PROJECT_DATA.color.previewImage).toBe(finalImage);
    const html = renderToStaticMarkup(<ProjectsScreen active hidden={false} year={3}
      onBack={() => {}} onHome={() => {}} onSelectProject={() => {}} />);
    const buttons = html.match(/<button[^>]*class="mock-button project-card"[\s\S]*?<\/button>/g)!;
    expect(buttons).toHaveLength(4);
    const colorButton = buttons.find((button) => button.includes("Disco de Newton"))!;
    expect(colorButton).toContain(`src="${finalImage}"`);
    expect(colorButton).toContain('class="robot-art color-machine project-preview-image"');
    expect(colorButton).toContain('alt=""');
    expect(colorButton).not.toContain("disabled");
    expect(buttons.filter((button) => button.includes('disabled=""'))).toHaveLength(2);
  });
});
