/// <reference types="node" />
import { statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Session } from "../application/sessionRepository";
import { MODE_ORDER } from "../domain/modes";
import { createPreparationState, groupPreparationParts, updatePreparationState } from "../domain/preparation";
import { isAssemblyStep } from "../domain/progress";
import type { IllustratedPart, Step } from "../presentation/types";
import montagemDeTeste from "./__fixtures__/montagem-de-teste";
import { CATALOGO, criarCatalogo, getProjectsForYear, getSteps } from "./catalogo";

const publicRoot = new URL("../../public/", import.meta.url);

function partImages(part: IllustratedPart): string[] {
  return [part.image.src, ...(part.axleSizeComparison?.references.map(({ image }) => image.src) ?? [])];
}

function stepImages(step: Step): string[] {
  return [
    step.image, step.partsImage, step.sizeImage, step.assemblyContext?.image,
    step.orientationDemo?.before, step.orientationDemo?.after,
    step.orientationTransition?.before, step.orientationTransition?.after,
    ...(step.requiredParts?.flatMap(partImages) ?? []),
    ...(step.preparationParts?.flatMap(partImages) ?? []),
  ].filter((image): image is string => image !== undefined);
}

describe("integridade do catálogo", () => {
  it("usa identificadores únicos para as sessões gravadas", () => {
    const ids = CATALOGO.map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("não abre outra sequência para um id fora do catálogo", () => {
    expect(() => getSteps(montagemDeTeste.id, 1)).toThrow(montagemDeTeste.id);
  });

  it.each(CATALOGO)("$id tem anos, peças válidas e referências para passos existentes", (montagem) => {
    expect(montagem.anos.length).toBeGreaterThan(0);
    expect(() => groupPreparationParts(montagem.pecas)).not.toThrow();

    const idsDasPecas = new Set<string>(montagem.pecas.map(({ id }) => id));
    for (const passo of montagem.passosModo1) {
      for (const [id, quantidade] of passo.pecas ?? []) {
        expect(idsDasPecas.has(id), id).toBe(true);
        expect(Number.isInteger(quantidade), id).toBe(true);
        expect(quantidade, id).toBeGreaterThan(0);
      }
    }

    const idsDosPassos = new Set<string | undefined>(montagem.passosModo1.map(({ sourceFile }) => sourceFile));
    const referencias = [
      ...montagem.grupos[2].map(({ throughSource }) => throughSource),
      ...montagem.grupos[3].map(({ throughSource }) => throughSource),
      ...Object.keys(montagem.guias ?? {}),
    ];
    for (const id of referencias) expect(idsDosPassos.has(id), id).toBe(true);
  });

  it.each(CATALOGO)("$id tem todas as imagens citadas", (montagem) => {
    const imagens = new Set([
      montagem.previa,
      ...montagem.pecas.flatMap(partImages),
      ...MODE_ORDER.flatMap((mode) => getSteps(montagem.id, mode).flatMap(stepImages)),
    ]);

    for (const imagem of imagens) {
      const arquivo = new URL(imagem.replace(/^\.?\//, ""), publicRoot);
      expect(arquivo.href.startsWith(publicRoot.href), imagem).toBe(true);
      expect(statSync(arquivo, { throwIfNoEntry: false })?.isFile(), imagem).toBe(true);
    }
  });
});

describe("compatibilidade das sessões do Disco de Newton", () => {
  // Ordem publicada antes do catálogo. O SQLite grava o índice, inclusive o das etapas iniciais.
  const ordemOriginal = {
    1: "previa separacao 1 2 3 4 5 6 7 8 9 10 11 12 13 15 16 17 18 19 20 20-1 21 22 23 24 25 26 27 28 29 30 31 32 32-1 33 34 35 36 37 flip 38 39 40 41 42 43 44 45 45_1 46 47 48 48_1 49 50 51",
    2: "previa separacao 1 3 5 7 9 11 13 16 18 20-1 22 24 26 28 30 32 33 35 37 39 41 43 45 45_1 47 48 49 50 51",
    3: "previa 7 9 11 18 20-1 24 28 30 33 37 41 45_1 47 49 50 51",
  };

  it.each(MODE_ORDER)("preserva todos os índices armazenados no modo %s", (mode) => {
    const ordem = getSteps("color", mode).map((step) => {
      if (step.isPreview) return "previa";
      if (step.isPreparation) return "separacao";
      return step.sourceFile?.replace(/\.(png|mp4)$/, "") ?? step.orientationDemo?.rotation;
    });
    expect(ordem).toEqual(ordemOriginal[mode].split(" "));
  });

  it.each([1, 2] as const)("restaura um grupo e peças salvos no modo %s", (mode) => {
    const historico = {
      id: 1, projectId: "color", mode, stepIndex: 1, groupIndex: 1,
      checkedUnitIds: ["white-beam-3:1", "axle-4:0"],
    } satisfies Session;
    const passo = getSteps(historico.projectId, historico.mode)[historico.stepIndex];
    expect(passo.isPreparation).toBe(true);
    const grupos = groupPreparationParts(passo.preparationParts ?? []);
    const estado = updatePreparationState(createPreparationState(), {
      type: "restore", groupIndex: historico.groupIndex, checkedUnitIds: historico.checkedUnitIds,
    }, grupos, false);
    expect(grupos[estado.groupIndex][0].family).toBe("EIXOS E ENGRENAGENS");
    expect(estado.checkedUnitIds).toEqual(new Set(historico.checkedUnitIds));
  });
});

it("cadastra outra montagem com um descritor e gera os três modos para o ano indicado", () => {
  const catalogo = criarCatalogo([...CATALOGO, montagemDeTeste]);
  const { id, previa } = montagemDeTeste;
  expect(catalogo.getProjectsForYear(6)).toEqual([
    ...getProjectsForYear(6),
    expect.objectContaining({ id, name: montagemDeTeste.nome, previewImage: previa }),
  ]);
  expect(catalogo.getProjectsForYear(3)).toEqual(getProjectsForYear(3));
  expect(catalogo.getModeOptions(id).map(({ stepCount }) => stepCount)).toEqual([2, 2, 1]);

  for (const mode of MODE_ORDER) {
    const passos = catalogo.getSteps(id, mode);
    expect(passos[0]).toMatchObject({ isPreview: true, image: previa });
    expect(passos.filter(({ isPreparation }) => isPreparation)).toHaveLength(mode === 3 ? 0 : 1);
    const etapas = passos.filter(isAssemblyStep);
    const pecas = etapas.flatMap(({ requiredParts }) => requiredParts?.map(({ id }) => id) ?? []);
    expect(pecas).toEqual(["viga", "conector"]);
  }
  expect(catalogo.getSteps(id, 3).at(-1)?.title).toBe("MONTE O CONJUNTO");
  expect(catalogo.getSteps(id, 1).find(({ sourceFile }) => sourceFile === "viga")?.imageGuide).toEqual(montagemDeTeste.guias.viga);
});
