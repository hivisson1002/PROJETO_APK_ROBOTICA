import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { getProject, getSteps } from "../data/catalogo";
import { COLOR_PREPARATION_PARTS } from "../data/montagens/color";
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
  it.each(groups.map((group, index) => [index + 1, group] as const))(
    "oferece ampliação às peças do grupo %i, preservando a escala fixa dos eixos e as confirmações",
    (_, group) => {
      const html = renderToStaticMarkup(<PreparationChecklist {...checklist} group={group} />);
      const count = getGroupUnitIds(group).length;
      const zoomCount = group.filter((part) => !part.axleSizeComparison).reduce((total, part) => total + part.quantity, 0);
      expect(html.match(/class="assembly-zoom" data-zoomed="false"/g)).toHaveLength(zoomCount);
      expect(html.match(/type="checkbox"/g)).toHaveLength(count);
      expect(html.match(/aria-label="AMPLIAÇÃO:/g)).toHaveLength(zoomCount);
      expect(html.match(/<div class="preparation-unit /g)).toHaveLength(zoomCount);
      expect(html).not.toContain("data-swipe-ignore");
      for (const label of html.matchAll(/<label\b[\s\S]*?<\/label>/g)) {
        expect(label[0]).not.toContain('class="assembly-zoom"');
      }
      expect(html).not.toContain('class="assembly-zoom-hint"');
      expect(html).not.toContain('class="assembly-zoom-reset"');
    },
  );

  it("ajusta as peças da preparação sem alterar as quantidades, caixas de seleção ou escala dos passos", () => {
    for (const [id, scale] of [["small-gear", .42], ["red-pin", .9], ["yellow-bush", .42], ["gray-spacer", .55]] as const) {
      const part = COLOR_PREPARATION_PARTS.find((item) => item.id === id)!;
      const html = renderToStaticMarkup(<PreparationChecklist {...checklist} group={[part]} />);
      expect(html).toContain(`transform:scale(${scale})`);
      expect(html.match(/type="checkbox"/g)).toHaveLength(part.quantity);
      expect(html).not.toMatch(/<input[^>]*style=/);
    }
    expect(COLOR_PREPARATION_PARTS.find((part) => part.id === "small-gear")!.imageScale).toBe(.35);
    expect(COLOR_PREPARATION_PARTS.find((part) => part.id === "red-pin")!.imageScale).toBeUndefined();
  });

  it("compara os dois eixos no mesmo cartão e mantém exatamente as nove confirmações do grupo", () => {
    const group = groups[1];
    const html = renderToStaticMarkup(<PreparationChecklist {...checklist} group={group} />);
    expect(html.match(/type="checkbox"/g)).toHaveLength(9);
    expect(html.match(/class="preparation-part preparation-axles"/g)).toHaveLength(1);
    expect(html.match(/class="axle-size-row is-requested"/g)).toHaveLength(2);
    expect(html).toContain('class="axle-size-comparison has-controls is-real-size"');
    expect(html).toContain('style="width:calc(32.55mm * var(--physical-display-scale, 1))"');
    expect(html).toContain('style="width:calc(64.575mm * var(--physical-display-scale, 1))"');
    expect(html).not.toContain("3,2 CM");
    expect(html).not.toContain("6,4 CM");
    expect(html).not.toContain("axle-real-size-button");
    expect(html).toContain('aria-label="EIXO CURTO, TAMANHO 4, unidade 1 de 1"');
    expect(html).toContain('aria-label="EIXO LONGO, TAMANHO 8, unidade 1 de 1"');
    expect(html).toContain("0 DE 9 PEÇAS LOCALIZADAS");
    expect(html).not.toContain('class="axle-size-row is-reference"');
  });

  it("preserva a confirmação individual e o contador dos eixos", () => {
    const html = renderToStaticMarkup(<PreparationChecklist {...checklist} group={groups[1]}
      checkedUnitIds={new Set(["axle-4:0"])} captionsVisible={false} />);
    expect(html.match(/checked=""/g)).toHaveLength(1);
    expect(html).toMatch(/aria-label="EIXO CURTO, TAMANHO 4, unidade 1 de 1"[^>]*checked=""/);
    expect(html).not.toMatch(/aria-label="EIXO LONGO, TAMANHO 8, unidade 1 de 1"[^>]*checked=""/);
    expect(html).not.toContain('class="axle-size-caption"');
    expect(html).toContain("1 DE 9 PEÇAS LOCALIZADAS");
  });

  it("organiza quatro vigas brancas à esquerda e quatro azuis à direita, com uma confirmação por unidade", () => {
    const html = renderToStaticMarkup(<PreparationChecklist {...checklist} />);
    const columns = [...html.matchAll(/<article class="preparation-part preparation-beam-column"[\s\S]*?<\/article>/g)]
      .map((match) => match[0]);
    expect(columns).toHaveLength(2);
    expect(columns[0]).toContain('aria-label="VIGAS BRANCAS"');
    expect(columns[1]).toContain('aria-label="VIGAS AZUIS EM L"');
    expect(columns[0].match(/type="checkbox"/g)).toHaveLength(4);
    expect(columns[1].match(/type="checkbox"/g)).toHaveLength(4);
    expect(columns[0].match(/class="preparation-beam-diagram"/g)).toHaveLength(4);
    expect(columns[0].match(/<image /g)).toHaveLength(4);
    expect(columns[0]).toContain('/vigas/viga-9.webp"');
    expect(columns[0]).toContain('/vigas/viga-7.webp"');
    expect(columns[0].match(/\/vigas\/viga-3\.webp"/g)).toHaveLength(2);
    expect(columns[0]).not.toContain("<rect");
    expect(columns[0]).not.toContain("<circle");
    expect(columns[1].match(/<image /g)).toHaveLength(4);
    const beams = [...columns[0].matchAll(/<svg class="preparation-beam-diagram"[\s\S]*?<\/svg>/g)];
    expect(beams.map((beam) => beam[0].match(/class="beam-hole-number"/g)?.length)).toEqual([3, 3, 7, 9]);
    expect(html.match(/type="checkbox"/g)).toHaveLength(8);
    expect(html.match(/<svg /g)).toHaveLength(8);
    expect(html).toContain("VIGA AZUL EM L, TAMANHO 8, unidade 4 de 4");
    expect(html).not.toContain("<h3");
    expect(html.replace(/<[^>]+>/g, " ")).toContain("VIGAS AZUIS EM L");
    expect(html).toContain("9 FUROS");
    expect(html.match(/class="preparation-name"/g)).toHaveLength(2);
    expect(html.match(/class="beam-hole-number"/g)).toHaveLength(22);
    expect(html).not.toContain("MOTOR");
    expect(html).not.toContain("MEDIDA PENDENTE");
    expect(html).not.toContain("conector-triplo.webp");
  });

  it("usa os nomes e imagens de outra montagem quando as vigas não pedem uma apresentação em colunas", () => {
    const group = [
      { id: "longa", family: "VIGAS", name: "VIGA VERMELHA", quantity: 1,
        image: { src: "/vermelha.webp", width: 640, height: 640, holeCenters: [[200, 320], [440, 320]] as const } },
      { id: "curta", family: "VIGAS", name: "VIGA VERDE", quantity: 1,
        image: { src: "/verde.webp", width: 640, height: 640 } },
    ];
    const html = renderToStaticMarkup(<PreparationChecklist {...checklist} group={group} />);
    expect(html.match(/type="checkbox"/g)).toHaveLength(2);
    expect(html).toContain("VIGA VERMELHA");
    expect(html).toContain('src="/verde.webp"');
    expect(html).not.toContain("preparation-beam-column");
    expect(html).not.toContain("VIGAS BRANCAS");
    expect(html).not.toContain("16 144 612 352");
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
        active hidden={false} project={getProject("color")} mode={1}
        steps={getSteps("color", 1)} stepIndex={1}
        preparation={{ ...checklist, group: groups[groupIndex], groupIndex }} canAdvance
        soundEnabled={false} captionsVisible rewardVersion={0}
        onBackToModes={() => {}} onPrevious={() => {}} onNext={() => {}} onToggleSound={() => {}} onToggleCaptions={() => {}}
        onSelectStep={() => {}} onStartAssembly={() => {}}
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
        active hidden={false} project={getProject("color")} mode={mode}
        steps={getSteps("color", mode)} stepIndex={1}
        preparation={checklist} canAdvance={false}
        soundEnabled={false} captionsVisible rewardVersion={0}
        onBackToModes={() => {}} onPrevious={() => {}} onNext={() => {}} onToggleSound={() => {}} onToggleCaptions={() => {}}
        onSelectStep={() => {}} onStartAssembly={() => {}}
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
      active hidden={false} project={getProject("color")} mode={1}
      steps={getSteps("color", 1)} stepIndex={1}
      preparation={{ ...checklist, group, groupIndex, checkedUnitIds: new Set(getGroupUnitIds(group)) }} canAdvance
      soundEnabled={false} captionsVisible rewardVersion={0}
      onBackToModes={() => {}} onPrevious={() => {}} onNext={() => {}} onToggleSound={() => {}} onToggleCaptions={() => {}}
      onSelectStep={() => {}} onStartAssembly={() => {}}
    />);
    expect(html).toContain(groupIndex === groups.length - 1 ? "PEÇAS SEPARADAS. VAMOS MONTAR!" : "GRUPO CONCLUÍDO. PODE CONTINUAR!");
    expect(html).not.toContain("AVANÇO LIVRE PARA TESTES");
  });

  it("repete os conectores e exibe os nomes de todos os tipos, incluindo a bucha 1/2", () => {
    const html = renderToStaticMarkup(<PreparationChecklist {...checklist} group={groups[2]} />);
    expect(html.match(/type="checkbox"/g)).toHaveLength(11);
    expect(html.match(/src="[^"]*conector-triplo\.webp"/g)).toHaveLength(3);
    expect(html.match(/src="[^"]*conector-simples\.webp"/g)).toHaveLength(4);
    expect(html.match(/src="[^"]*bucha-1\.webp"/g)).toHaveLength(2);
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
      active hidden={false} project={getProject("color")} mode={1}
        steps={getSteps("color", 1)} stepIndex={1}
        preparation={checklist} canAdvance={false}
        soundEnabled={false} captionsVisible={captionsVisible} rewardVersion={0}
        onBackToModes={() => {}} onPrevious={() => {}} onNext={() => {}} onToggleSound={() => {}} onToggleCaptions={() => {}}
        onSelectStep={() => {}} onStartAssembly={() => {}}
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
