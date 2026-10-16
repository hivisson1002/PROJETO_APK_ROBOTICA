import { describe, expect, it } from "vitest";
import { COLOR_PREPARATION_PARTS } from "../data/preparationParts";
import { getSteps } from "../data/projects";
import {
  createPreparationState,
  getGroupUnitIds,
  groupPreparationParts,
  isPreparationGroupComplete,
  updatePreparationState,
} from "./preparation";

const groups = groupPreparationParts(COLOR_PREPARATION_PARTS);

describe("preparação por grupos", () => {
  it("separa por semelhança em quatro grupos, preservando as quantidades", () => {
    expect(groups).toHaveLength(4);
    expect(groups.map((group) => group[0].family)).toEqual([
      "VIGAS", "EIXOS E ENGRENAGENS", "CONECTORES E BUCHAS", "COMPONENTES PRINCIPAIS",
    ]);
    expect(groups.every((group) => group.every((part) => part.family === group[0].family))).toBe(true);
    expect(groups.map((group) => getGroupUnitIds(group).length)).toEqual([8, 9, 11, 3]);
    expect(groups.flat()).toEqual(COLOR_PREPARATION_PARTS);
    const unitIds = groups.flatMap(getGroupUnitIds);
    expect(unitIds).toHaveLength(31);
    expect(new Set(unitIds).size).toBe(31);
  });

  it("não cria grupos vazios quando há menos de três tipos", () => {
    expect(groupPreparationParts([])).toEqual([]);
    expect(groupPreparationParts(COLOR_PREPARATION_PARTS.slice(0, 2)).map((group) => group.length)).toEqual([2]);
  });

  it("reúne peças semelhantes mesmo quando a lista de entrada está intercalada", () => {
    const parts = [COLOR_PREPARATION_PARTS[0], COLOR_PREPARATION_PARTS[4], COLOR_PREPARATION_PARTS[1]];
    expect(groupPreparationParts(parts)).toEqual([[parts[0], parts[2]], [parts[1]]]);
  });

  it("rejeita quantidades inválidas, famílias vazias e identificadores repetidos", () => {
    const part = COLOR_PREPARATION_PARTS[0];
    for (const quantity of [0, -1, 1.5]) {
      expect(() => groupPreparationParts([{ ...part, quantity }])).toThrow();
    }
    expect(() => groupPreparationParts([{ ...part, family: " " }])).toThrow();
    expect(() => groupPreparationParts([part, part])).toThrow();
  });

  it("inclui a checklist somente na preparação dos modos 1 e 2", () => {
    for (const mode of [1, 2] as const) {
      const steps = getSteps("color", mode);
      expect(steps.find((step) => step.isPreparation)?.preparationParts).toBe(COLOR_PREPARATION_PARTS);
      expect(steps.filter((step) => !step.isPreparation).every((step) => !step.preparationParts)).toBe(true);
    }
    expect(getSteps("color", 3).some((step) => step.preparationParts)).toBe(false);
    expect(getSteps("excavator", 1).some((step) => step.preparationParts)).toBe(false);
  });

  it("mantém tamanhos separados das quantidades, sem inferir medidas ausentes", () => {
    const byId = Object.fromEntries(COLOR_PREPARATION_PARTS.map((part) => [part.id, part]));
    expect(byId["white-beam-9"]).toMatchObject({ sizeLabel: "9 FUROS", quantity: 1 });
    expect(byId["white-beam-3"]).toMatchObject({ sizeLabel: "3 FUROS", quantity: 2 });
    expect(byId["white-beam-7"]).toMatchObject({ sizeLabel: "7 FUROS", quantity: 1 });
    expect(byId["blue-arm"]).toMatchObject({ sizeLabel: "TAMANHO 8", quantity: 4 });
    expect(byId["axle-8"]).toMatchObject({ sizeLabel: "TAMANHO 8", quantity: 1 });
    expect(byId["axle-4"]).toMatchObject({ sizeLabel: "TAMANHO 4", quantity: 1 });
    expect(byId["large-gear"]).toMatchObject({ sizeLabel: "40 DENTES", quantity: 2 });
    expect(byId["small-gear"]).toMatchObject({ sizeLabel: "8 DENTES", quantity: 1 });
    expect(byId["yellow-bush"]).toMatchObject({ name: "BUCHA 1/2", quantity: 2 });
    expect(byId["yellow-bush"].sizeLabel).toBeUndefined();
    expect(COLOR_PREPARATION_PARTS.some((part) => part.sizeLabel?.includes("UNIDADES"))).toBe(false);
    expect(byId["red-pin"].sizeLabel).toBeUndefined();
    expect(byId["black-pin"].sizeLabel).toBeUndefined();
    for (const part of COLOR_PREPARATION_PARTS) {
      if (!part.image.crop) continue;
      const [x, y, width, height] = part.image.crop;
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + width).toBeLessThanOrEqual(part.image.width);
      expect(y + height).toBeLessThanOrEqual(part.image.height);
    }
  });

  it("numera exatamente os furos das vigas brancas, dentro de cada imagem", () => {
    const numberedParts = COLOR_PREPARATION_PARTS.filter((part) => part.image.holeCenters);
    expect(numberedParts.map((part) => part.image.holeCenters!.length)).toEqual([9, 3, 7]);
    for (const part of numberedParts) {
      for (const [x, y] of part.image.holeCenters!) {
        expect(x).toBeGreaterThan(0);
        expect(y).toBeGreaterThan(0);
        expect(x).toBeLessThan(part.image.width);
        expect(y).toBeLessThan(part.image.height);
      }
    }
  });

  it("utiliza a imagem individual atualizada do eixo 4, sem recortar o inventário antigo", () => {
    const axle = COLOR_PREPARATION_PARTS.find((part) => part.id === "axle-4")!;
    expect(axle.image.src).toBe("/assets/montagens/o-que-e-cor/pecas/eixos/eixo-4.png");
    expect(axle.image.crop).toBeUndefined();
    expect(axle).toMatchObject({ quantity: 1, sizeLabel: "TAMANHO 4" });
    expect(COLOR_PREPARATION_PARTS.every((part) => part.image.src.includes("/pecas/"))).toBe(true);
  });
});

describe("confirmação das unidades", () => {
  it("exige confirmar todas as unidades, não apenas um exemplar do tipo", () => {
    const part = COLOR_PREPARATION_PARTS.find((item) => item.id === "black-pin")!;
    const ids = getGroupUnitIds([part]);
    expect(isPreparationGroupComplete([part], new Set(ids.slice(0, 3)))).toBe(false);
    expect(isPreparationGroupComplete([part], new Set(ids))).toBe(true);
    expect(isPreparationGroupComplete([], new Set())).toBe(false);
  });

  it("permite avançar com grupo incompleto para testes e ignora unidades de outros grupos", () => {
    const state = createPreparationState();
    expect(updatePreparationState(state, { type: "next" }, groups).groupIndex).toBe(1);
    expect(updatePreparationState(state, { type: "toggle", unitId: "motor:0" }, groups)).toBe(state);
  });

  it("percorre todos os grupos sem marcar peças e sem disparar a estrela", () => {
    let state = createPreparationState();
    for (let index = 0; index < groups.length; index++) {
      state = updatePreparationState(state, { type: "next" }, groups);
      expect(state.groupIndex).toBe(Math.min(index + 1, groups.length - 1));
    }
    expect(state.checkedUnitIds.size).toBe(0);
    expect(state.completionVersion).toBe(0);
    expect(updatePreparationState(createPreparationState(), { type: "next" }, [])).toEqual(createPreparationState());
  });

  it("preserva uma seleção parcial ao avançar e voltar", () => {
    const unitId = getGroupUnitIds(groups[0])[0];
    let state = updatePreparationState(createPreparationState(), { type: "toggle", unitId }, groups);
    state = updatePreparationState(state, { type: "next" }, groups);
    state = updatePreparationState(state, { type: "previous" }, groups);
    expect([...state.checkedUnitIds]).toEqual([unitId]);
    expect(state.completionVersion).toBe(0);
  });

  it("preserva confirmações ao avançar e voltar e permite desmarcar uma unidade", () => {
    let state = createPreparationState();
    for (const unitId of getGroupUnitIds(groups[0])) {
      state = updatePreparationState(state, { type: "toggle", unitId }, groups);
    }
    state = updatePreparationState(state, { type: "next" }, groups);
    expect(state.groupIndex).toBe(1);
    state = updatePreparationState(state, { type: "previous" }, groups);
    expect(isPreparationGroupComplete(groups[0], state.checkedUnitIds)).toBe(true);
    state = updatePreparationState(state, { type: "toggle", unitId: "white-beam-3:0" }, groups);
    expect(state.checkedUnitIds.has("white-beam-3:0")).toBe(false);
    expect(state.checkedUnitIds.has("white-beam-3:1")).toBe(true);
    expect(isPreparationGroupComplete(groups[0], state.checkedUnitIds)).toBe(false);
  });

  it("mantém a navegação dentro dos grupos e limpa o estado ao reiniciar", () => {
    let state = updatePreparationState(createPreparationState(), { type: "previous" }, groups);
    expect(state.groupIndex).toBe(0);
    for (const group of groups) {
      for (const unitId of getGroupUnitIds(group)) {
        state = updatePreparationState(state, { type: "toggle", unitId }, groups);
      }
      state = updatePreparationState(state, { type: "next" }, groups);
    }
    expect(state.groupIndex).toBe(groups.length - 1);
    expect(state.checkedUnitIds.size).toBe(31);
    expect(state.completionVersion).toBe(groups.length);
    expect(updatePreparationState(state, { type: "reset" }, groups)).toEqual(createPreparationState());
  });

  it("dispara a celebração ao confirmar a última unidade, sem repetir ao navegar", () => {
    let state = createPreparationState();
    const unitIds = getGroupUnitIds(groups[0]);
    for (const unitId of unitIds.slice(0, -1)) {
      state = updatePreparationState(state, { type: "toggle", unitId }, groups);
    }
    expect(state.completionVersion).toBe(0);
    state = updatePreparationState(state, { type: "toggle", unitId: unitIds.at(-1)! }, groups);
    expect(state.completionVersion).toBe(1);
    state = updatePreparationState(state, { type: "next" }, groups);
    state = updatePreparationState(state, { type: "previous" }, groups);
    expect(state.completionVersion).toBe(1);
    state = updatePreparationState(state, { type: "toggle", unitId: unitIds[0] }, groups);
    expect(state.completionVersion).toBe(1);
    state = updatePreparationState(state, { type: "toggle", unitId: unitIds[0] }, groups);
    expect(state.completionVersion).toBe(2);
  });
});
