import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { COLOR_PREPARATION_PARTS } from "../data/preparationParts";
import { getSteps, PROJECT_DATA } from "../data/projects";
import { getGroupUnitIds, groupPreparationParts } from "../domain/preparation";
import { GuideScreen } from "../screens/GuideScreen";
import { PreparationChecklist } from "./PreparationChecklist";

const groups = groupPreparationParts(COLOR_PREPARATION_PARTS);
const checklist = {
  group: groups[0],
  groupIndex: 0,
  groupCount: groups.length,
  checkedUnitIds: new Set<string>(),
  onToggleUnit: () => {},
};

describe("tela de separação", () => {
  it("mostra apenas o grupo atual e repete uma imagem e uma checkbox por unidade", () => {
    const html = renderToStaticMarkup(<PreparationChecklist {...checklist} />);
    expect(html.match(/type="checkbox"/g)).toHaveLength(8);
    expect(html.match(/<img /g)).toHaveLength(4);
    expect(html.match(/<svg /g)).toHaveLength(4);
    expect(html).toContain("VIGA AZUL EM L, TAMANHO 8, unidade 4 de 4");
    expect(html).not.toContain("<h3");
    expect(html.replace(/<[^>]+>/g, " ")).toContain("VIGA AZUL EM L");
    expect(html).toContain("9 FUROS");
    expect(html.match(/class="preparation-name"/g)).toHaveLength(groups[0].length);
    expect(html.match(/class="beam-hole-number"/g)).toHaveLength(22);
    expect(html).not.toContain("MOTOR");
    expect(html).not.toContain("MEDIDA PENDENTE");
    expect(html).not.toContain("conector-triplo.png");
  });

  it("apresenta confirmações e mantém as peças já localizadas marcadas", () => {
    const checkedUnitIds = new Set(getGroupUnitIds(groups[0]));
    const html = renderToStaticMarkup(<PreparationChecklist {...checklist} checkedUnitIds={checkedUnitIds} />);
    expect(html.match(/checked=""/g)).toHaveLength(8);
    expect(html).toContain("8 DE 8 PEÇAS LOCALIZADAS");
  });

  it.each([0, groups.length - 1])("libera o avanço no grupo %i sem simular sua conclusão", (groupIndex) => {
    const html = renderToStaticMarkup(
      <GuideScreen
        active hidden={false} project={PROJECT_DATA.color} mode={1}
        steps={getSteps("color", 1)} stepIndex={1}
        preparation={{ ...checklist, group: groups[groupIndex], groupIndex }} canAdvance
        soundEnabled={false} captionsVisible rewardVersion={0}
        onBackToModes={() => {}} onPrevious={() => {}} onNext={() => {}} onToggleSound={() => {}} onToggleCaptions={() => {}}
        onSelectStep={() => {}}
      />,
    );
    expect(html).not.toMatch(/class="nav-button next"[^>]*disabled/);
    expect(html).not.toContain("AVANÇO LIVRE PARA TESTES");
    expect(html).not.toContain('class="preparation-footer-note"');
    expect(html).not.toContain("GRUPO CONCLUÍDO. PODE CONTINUAR!");
    expect(html).not.toContain("PEÇAS SEPARADAS. VAMOS MONTAR!");
    expect(html).toContain(groupIndex === groups.length - 1 ? "Iniciar montagem" : "Ir para o próximo grupo de peças");
  });

  it.each([1, 2] as const)("integra a preparação ao modo %i, sem exibir o inventário inteiro", (mode) => {
    const html = renderToStaticMarkup(
      <GuideScreen
        active hidden={false} project={PROJECT_DATA.color} mode={mode}
        steps={getSteps("color", mode)} stepIndex={1}
        preparation={checklist} canAdvance={false}
        soundEnabled={false} captionsVisible rewardVersion={0}
        onBackToModes={() => {}} onPrevious={() => {}} onNext={() => {}} onToggleSound={() => {}} onToggleCaptions={() => {}}
        onSelectStep={() => {}}
      />,
    );
    expect(html).toContain("GRUPO 1 DE 4");
    expect(html).toContain(">VIGAS</h2>");
    expect(html).toContain("Ir para o próximo grupo de peças");
    expect(html).toMatch(/class="nav-button next"[^>]*disabled=""/);
    expect(html).not.toContain("assembly-reference-image");
    expect(html).toContain("MARQUE AS PEÇAS QUE JÁ ENCONTROU");
  });

  it.each([0, groups.length - 1])("preserva a confirmação real do grupo %i após retirar o aviso de testes", (groupIndex) => {
    const group = groups[groupIndex];
    const html = renderToStaticMarkup(<GuideScreen
      active hidden={false} project={PROJECT_DATA.color} mode={1}
      steps={getSteps("color", 1)} stepIndex={1}
      preparation={{ ...checklist, group, groupIndex, checkedUnitIds: new Set(getGroupUnitIds(group)) }} canAdvance
      soundEnabled={false} captionsVisible rewardVersion={0}
      onBackToModes={() => {}} onPrevious={() => {}} onNext={() => {}} onToggleSound={() => {}} onToggleCaptions={() => {}}
      onSelectStep={() => {}}
    />);
    expect(html).toContain(groupIndex === groups.length - 1 ? "PEÇAS SEPARADAS. VAMOS MONTAR!" : "GRUPO CONCLUÍDO. PODE CONTINUAR!");
    expect(html).not.toContain("AVANÇO LIVRE PARA TESTES");
  });

  it("repete os conectores e exibe os nomes de todos os tipos, incluindo a bucha 1/2", () => {
    const html = renderToStaticMarkup(<PreparationChecklist {...checklist} group={groups[2]} />);
    expect(html.match(/type="checkbox"/g)).toHaveLength(11);
    expect(html.match(/src="[^\"]*conector-triplo.png"/g)).toHaveLength(3);
    expect(html.match(/src="[^\"]*conector-simples.png"/g)).toHaveLength(4);
    expect(html.match(/src="[^\"]*bucha-1.png"/g)).toHaveLength(2);
    expect(html.match(/class="preparation-name"/g)).toHaveLength(groups[2].length);
    expect(html.replace(/<[^>]+>/g, " ")).toContain("BUCHA 1/2");
    expect(html).not.toContain("TAMANHO: 1");
  });

  it("oculta legendas sem remover checkboxes, numeração ou descrições acessíveis", () => {
    const html = renderToStaticMarkup(<PreparationChecklist {...checklist} captionsVisible={false} />);
    expect(html).not.toContain('class="preparation-caption"');
    expect(html).not.toContain('class="preparation-name"');
    expect(html.match(/type="checkbox"/g)).toHaveLength(8);
    expect(html.match(/class="beam-hole-number"/g)).toHaveLength(22);
    expect(html).toContain('aria-label="VIGA BRANCA, 9 FUROS, unidade 1 de 1"');
  });

  it.each([true, false])("apresenta o controle de legendas com estado %s", (captionsVisible) => {
    const html = renderToStaticMarkup(
      <GuideScreen
        active hidden={false} project={PROJECT_DATA.color} mode={1}
        steps={getSteps("color", 1)} stepIndex={1}
        preparation={checklist} canAdvance={false}
        soundEnabled={false} captionsVisible={captionsVisible} rewardVersion={0}
        onBackToModes={() => {}} onPrevious={() => {}} onNext={() => {}} onToggleSound={() => {}} onToggleCaptions={() => {}}
        onSelectStep={() => {}}
      />,
    );
    expect(html).toContain(`class="captions-button" type="button" aria-pressed="${captionsVisible}"`);
    expect(html).toContain(captionsVisible ? "OCULTAR LEGENDAS" : "MOSTRAR LEGENDAS");
    expect(html.includes('class="preparation-caption"')).toBe(captionsVisible);
  });

  it("aceita uma imagem individual sem recorte do inventário", () => {
    const part = {
      ...COLOR_PREPARATION_PARTS[0],
      image: { src: "/assets/pecas/viga-9.png", width: 692, height: 433 },
    };
    const html = renderToStaticMarkup(<PreparationChecklist {...checklist} group={[part]} />);
    expect(html).toContain('src="/assets/pecas/viga-9.png"');
    expect(html).not.toContain("<svg");
    expect(html).toContain("9 FUROS");
  });
});
