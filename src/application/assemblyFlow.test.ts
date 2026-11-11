import { describe, expect, it } from "vitest";
import { getSteps } from "../data/projects";
import type { Step } from "../domain/models";
import {
  createPreparationState, getGroupUnitIds, groupPreparationParts, isPreparationGroupComplete,
  updatePreparationState,
} from "../domain/preparation";
import {
  createAssemblyProgress, decideNextStep, decidePreviousStep, decideSelectStep, decideStartAssembly,
  getAssemblyFlowStatus, shouldConfirmAssemblyExit, shouldShowAssemblyStart, updateAssemblyProgress, type AssemblyFlowContext,
} from "./assemblyFlow";

const steps: Step[] = [
  { title: "PRÉVIA", text: "", isPreview: true },
  { title: "PEÇAS", text: "", isPreparation: true },
  { title: "PRIMEIRO ENCAIXE", text: "" },
  { title: "ÚLTIMO ENCAIXE", text: "" },
];

describe("confirmação de saída da montagem", () => {
  it.each([
    ["color", 1], ["color", 2], ["color", 3],
    ["excavator", 1], ["excavator", 2], ["excavator", 3],
  ] as const)("pede confirmação nos encaixes de %s, modo %i, sem confirmar na prévia ou preparação", (projectId, mode) => {
    const projectSteps = getSteps(projectId, mode);
    projectSteps.forEach((step, index) => {
      expect(shouldConfirmAssemblyExit(projectSteps, index))
        .toBe(!step.isPreview && !step.isPreparation);
    });
  });

  it("ignora sequências vazias e índices inválidos", () => {
    expect(shouldConfirmAssemblyExit([], 0)).toBe(false);
    expect(shouldConfirmAssemblyExit(steps, -1)).toBe(false);
    expect(shouldConfirmAssemblyExit(steps, steps.length)).toBe(false);
  });
});

function createContext(overrides: Partial<AssemblyFlowContext> = {}): AssemblyFlowContext {
  return {
    steps,
    stepIndex: 2,
    mode: 1,
    preparation: { groupIndex: 0, groupCount: 4, groupComplete: false },
    requirePreparationConfirmation: false,
    ...overrides,
  };
}

describe("identificação do início da montagem", () => {
  it.each([
    ["color", 1], ["color", 2], ["color", 3],
    ["excavator", 1], ["excavator", 2], ["excavator", 3],
  ] as const)("mostra o aviso somente no primeiro acesso à montagem de %s, modo %i", (projectId, mode) => {
    const projectSteps = getSteps(projectId, mode);
    const first = projectSteps.findIndex((step) => !step.isPreview && !step.isPreparation);
    expect(shouldShowAssemblyStart(projectSteps, first, false)).toBe(true);
    expect(shouldShowAssemblyStart(projectSteps, first, true)).toBe(false);
    projectSteps.forEach((_, index) => {
      if (index !== first) expect(shouldShowAssemblyStart(projectSteps, index, false)).toBe(false);
    });
  });

  it("ignora sequências vazias, introdutórias e índices inválidos", () => {
    expect(shouldShowAssemblyStart([], 0, false)).toBe(false);
    expect(shouldShowAssemblyStart(steps.slice(0, 2), -1, false)).toBe(false);
    expect(shouldShowAssemblyStart(steps, -1, false)).toBe(false);
    expect(shouldShowAssemblyStart(steps, 10, false)).toBe(false);
  });
});

describe("decisões de avanço", () => {
  it("avança a prévia sem solicitar reforço positivo", () => {
    expect(decideNextStep(createContext({ stepIndex: 0 }))).toEqual({ type: "advance", reward: false });
  });

  it("avança um encaixe solicitando reforço positivo", () => {
    expect(decideNextStep(createContext())).toEqual({ type: "advance", reward: true });
  });

  it("avança uma conferência sem reforço, preservando o avanço de montagem sem novas peças", () => {
    const checking = steps.map((step, index) => index === 2 ? { ...step, isCheck: true } : step);
    expect(decideNextStep(createContext({ steps: checking }))).toEqual({ type: "advance", reward: false });
    const detailed = getSteps("color", 1).filter((step) => !step.isPreview && !step.isPreparation);
    expect(detailed[22].title).toBe("ENCAIXE O CONJUNTO DA ENGRENAGEM");
    expect(detailed[22].requiredParts).toEqual([]);
    expect(decideNextStep(createContext({ steps: detailed, stepIndex: 22 })))
      .toEqual({ type: "advance", reward: true });
  });

  it.each([1, 2, 3] as const)("silencia apenas as conferências isoladas, preservando os encaixes do Modo %i", (mode) => {
    const projectSteps = getSteps("color", mode).filter((step) => !step.isPreview && !step.isPreparation);
    const quiet: number[] = [];
    projectSteps.forEach((step, index) => {
      const decision = decideNextStep(createContext({ steps: projectSteps, stepIndex: index, mode }));
      if (decision.type === "advance" && !decision.reward) quiet.push(index + 1);
      if (step.requiredParts?.length) expect(decision).toEqual({ type: "advance", reward: true });
      if (index === projectSteps.length - 1) expect(decision).toEqual({ type: "complete" });
    });
    expect(quiet).toEqual(mode === 1
      ? [3, 5, 7, 9, 11, 13, 15, 17, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 41, 43, 45, 47, 48, 50, 52, 53]
      : mode === 2 ? [24, 27] : []);
  });

  it("conclui o último passo, sem avançar além dele", () => {
    expect(decideNextStep(createContext({ stepIndex: 3 }))).toEqual({ type: "complete" });
  });

  it("permite concluir uma montagem com apenas um passo", () => {
    expect(decideNextStep(createContext({ steps: [steps[2]], stepIndex: 0 }))).toEqual({ type: "complete" });
  });

  it.each([1, 2] as const)("percorre grupos na preparação do Modo %i", (mode) => {
    const context = createContext({ stepIndex: 1, mode });
    expect(getAssemblyFlowStatus(context)).toMatchObject({ isPreparing: true, canAdvance: true });
    expect(decideNextStep(context)).toEqual({ type: "next-group" });
  });

  it("sai do último grupo sem premiar peças não confirmadas", () => {
    const context = createContext({
      stepIndex: 1,
      preparation: { groupIndex: 3, groupCount: 4, groupComplete: false },
    });
    expect(getAssemblyFlowStatus(context).isLastGroup).toBe(true);
    expect(decideNextStep(context)).toEqual({ type: "advance", reward: false });
  });

  it("respeita a exigência de confirmação quando fornecida pela configuração", () => {
    const context = createContext({ stepIndex: 1, requirePreparationConfirmation: true });
    expect(getAssemblyFlowStatus(context).canAdvance).toBe(false);
    expect(decideNextStep(context)).toEqual({ type: "blocked" });
    expect(decideNextStep({
      ...context, preparation: { ...context.preparation, groupComplete: true },
    })).toEqual({ type: "next-group" });
  });

  it("libera a montagem quando o último grupo obrigatório está completo", () => {
    expect(decideNextStep(createContext({
      stepIndex: 1,
      requirePreparationConfirmation: true,
      preparation: { groupIndex: 3, groupCount: 4, groupComplete: true },
    }))).toEqual({ type: "advance", reward: false });
  });

  it.each([0, 2, 3])("não bloqueia o passo %i por uma checklist incompleta fora da preparação", (stepIndex) => {
    const context = createContext({ stepIndex, requirePreparationConfirmation: true });
    expect(getAssemblyFlowStatus(context)).toMatchObject({ isPreparing: false, canAdvance: true });
    expect(decideNextStep(context).type).not.toBe("blocked");
  });

  it("não ativa grupos no Modo 3", () => {
    const context = createContext({ stepIndex: 1, mode: 3, requirePreparationConfirmation: true });
    expect(getAssemblyFlowStatus(context)).toMatchObject({ isPreparing: false, canAdvance: true });
    expect(decideNextStep(context)).toEqual({ type: "advance", reward: false });
  });

  it("não ativa checklist numa preparação sem grupos", () => {
    const context = createContext({
      stepIndex: 1,
      requirePreparationConfirmation: true,
      preparation: { groupIndex: 0, groupCount: 0, groupComplete: false },
    });
    expect(getAssemblyFlowStatus(context)).toMatchObject({ isPreparing: false, canAdvance: true });
    expect(decideNextStep(context)).toEqual({ type: "advance", reward: false });
  });
});

describe("decisões de retorno", () => {
  const preparation = { groupIndex: 2, groupCount: 4, groupComplete: false };

  it("volta entre grupos antes de sair da preparação", () => {
    expect(decidePreviousStep(createContext({ stepIndex: 1, preparation }))).toEqual({ type: "previous-group" });
  });

  it("volta à prévia a partir do primeiro grupo", () => {
    expect(decidePreviousStep(createContext({ stepIndex: 1 }))).toEqual({ type: "previous" });
  });

  it("volta um passo de montagem sem retroceder grupos", () => {
    expect(decidePreviousStep(createContext({ preparation }))).toEqual({ type: "previous" });
  });

  it("ignora o índice do grupo no Modo 3", () => {
    expect(decidePreviousStep(createContext({ stepIndex: 1, mode: 3, preparation }))).toEqual({ type: "previous" });
  });
});

describe("estado do progresso", () => {
  it("inicia no primeiro passo sem reforços anteriores", () => {
    expect(createAssemblyProgress()).toEqual({ stepIndex: 0, rewardVersion: 0 });
  });

  it("acumula avanços e solicita reforço somente quando indicado", () => {
    let state = createAssemblyProgress();
    state = updateAssemblyProgress(state, { type: "advance", reward: false });
    expect(state).toEqual({ stepIndex: 1, rewardVersion: 0 });
    state = updateAssemblyProgress(state, { type: "advance", reward: true });
    state = updateAssemblyProgress(state, { type: "advance", reward: true });
    expect(state).toEqual({ stepIndex: 3, rewardVersion: 2 });
  });

  it("volta preservando os reforços e respeita o primeiro passo", () => {
    let state = { stepIndex: 1, rewardVersion: 2 };
    state = updateAssemblyProgress(state, { type: "previous" });
    state = updateAssemblyProgress(state, { type: "previous" });
    expect(state).toEqual({ stepIndex: 0, rewardVersion: 2 });
  });

  it("registra a celebração de grupo sem mudar o passo", () => {
    const previous = { stepIndex: 1, rewardVersion: 2 };
    expect(updateAssemblyProgress(previous, { type: "reward" })).toEqual({ stepIndex: 1, rewardVersion: 3 });
    expect(previous).toEqual({ stepIndex: 1, rewardVersion: 2 });
  });

  it("reinicia passo e reforços sem modificar o estado anterior", () => {
    const previous = { stepIndex: 3, rewardVersion: 2 };
    expect(updateAssemblyProgress(previous, { type: "restart" })).toEqual(createAssemblyProgress());
    expect(previous).toEqual({ stepIndex: 3, rewardVersion: 2 });
  });
});

describe("salto para uma etapa pela miniatura", () => {
  it("seleciona a última etapa sem concluir o projeto nem conceder reforços", () => {
    const context = createContext();
    const decision = decideSelectStep(context, 3);
    expect(decision).toEqual({ type: "select", stepIndex: 3 });
    if (decision.type !== "select") throw new Error("Salto deveria estar liberado");
    const previous = { stepIndex: 2, rewardVersion: 4 };
    const selected = updateAssemblyProgress(previous, decision);
    expect(selected).toEqual({ stepIndex: 3, rewardVersion: 4 });
    expect(previous).toEqual({ stepIndex: 2, rewardVersion: 4 });
    // A conclusão ainda depende de pressionar a seta no último passo.
    expect(decideNextStep({ ...context, stepIndex: selected.stepIndex })).toEqual({ type: "complete" });
  });

  it("permite voltar por uma miniatura preservando os reforços anteriores", () => {
    const decision = decideSelectStep(createContext({ stepIndex: 3 }), 2);
    expect(decision).toEqual({ type: "select", stepIndex: 2 });
    if (decision.type !== "select") throw new Error("Retorno deveria estar liberado");
    expect(updateAssemblyProgress({ stepIndex: 3, rewardVersion: 2 }, decision))
      .toEqual({ stepIndex: 2, rewardVersion: 2 });
  });

  it.each([-1, 0, 1, 2, 4, 1.5, NaN, Infinity])("ignora destino inválido, introdutório ou já atual: %s", (target) => {
    expect(decideSelectStep(createContext(), target)).toEqual({ type: "blocked" });
  });

  it.each([0, 1])("não permite pular a etapa introdutória %i", (stepIndex) => {
    expect(decideSelectStep(createContext({ stepIndex }), 3)).toEqual({ type: "blocked" });
  });

  it.each([1, 2, 3] as const)("permite saltar entre etapas de montagem do Modo %i", (mode) => {
    const projectSteps = getSteps("color", mode);
    const first = projectSteps.findIndex((step) => !step.isPreview && !step.isPreparation);
    const last = projectSteps.length - 1;
    expect(decideSelectStep(createContext({ steps: projectSteps, stepIndex: first, mode }), last))
      .toEqual({ type: "select", stepIndex: last });
    expect(decideSelectStep(createContext({ steps: projectSteps, stepIndex: last, mode }), first))
      .toEqual({ type: "select", stepIndex: first });
  });
});

describe("começar montagem a partir da preparação", () => {
  it.each([1, 2, 3] as const)("permite começar pela prévia do modo %i sem depender do checklist", (mode) => {
    const projectSteps = getSteps("color", mode);
    const first = mode === 3 ? 1 : 2;
    const decision = decideStartAssembly(createContext({ steps: projectSteps, stepIndex: 0, mode,
      requirePreparationConfirmation: true }));
    expect(decision).toEqual({ type: "select", stepIndex: first });
    if (decision.type !== "select") throw new Error("Atalho deveria estar liberado");
    expect(projectSteps[decision.stepIndex].title).toBe(mode === 3
      ? "PREPARE A VIGA COM OS CONECTORES AZUIS" : "PEGUE A VIGA DE 9 FUROS");
    expect(updateAssemblyProgress({ stepIndex: 0, rewardVersion: 0 }, decision))
      .toEqual({ stepIndex: first, rewardVersion: 0 });
  });

  it.each([1, 2] as const)("abre o primeiro encaixe do modo %i em qualquer grupo e estado do checklist", (mode) => {
    const projectSteps = getSteps("color", mode);
    const preparationIndex = projectSteps.findIndex((step) => step.isPreparation);
    const groups = groupPreparationParts(projectSteps[preparationIndex].preparationParts ?? []);
    groups.forEach((group, groupIndex) => {
      const units = getGroupUnitIds(group);
      for (const checked of [[], units.slice(0, 1), units]) {
        const checkedUnitIds = new Set(checked);
        const context = createContext({
          steps: projectSteps, stepIndex: preparationIndex, mode,
          requirePreparationConfirmation: true,
          preparation: { groupIndex, groupCount: groups.length,
            groupComplete: isPreparationGroupComplete(group, checkedUnitIds) },
        });
        const decision = decideStartAssembly(context);
        expect(decision).toEqual({ type: "select", stepIndex: 2 });
        if (decision.type !== "select") throw new Error("Atalho deveria estar liberado");
        expect(shouldShowAssemblyStart(projectSteps, decision.stepIndex, true)).toBe(false);
        expect(updateAssemblyProgress({ stepIndex: preparationIndex, rewardVersion: 3 }, decision))
          .toEqual({ stepIndex: 2, rewardVersion: 3 });
        expect(checkedUnitIds).toEqual(new Set(checked));
        // Retornar ao checklist mantém o grupo escolhido e o fluxo normal.
        expect(decidePreviousStep({ ...context, stepIndex: decision.stepIndex })).toEqual({ type: "previous" });
        expect(decideNextStep(context).type).toBe(checked.length < units.length
          ? "blocked" : groupIndex < groups.length - 1 ? "next-group" : "advance");
      }
    });
  });

  it("localiza a montagem pelos indicadores, sem depender de um índice fixo ou de um projeto", () => {
    const projectSteps = [steps[1], steps[0], steps[1], steps[2], steps[3]];
    expect(decideStartAssembly(createContext({ steps: projectSteps, stepIndex: 0, mode: 3 })))
      .toEqual({ type: "select", stepIndex: 3 });
    expect(decideStartAssembly(createContext({ steps: [steps[1]], stepIndex: 0 })))
      .toEqual({ type: "blocked" });
    expect(decideStartAssembly(createContext())).toEqual({ type: "blocked" });
    expect(decideStartAssembly(createContext({ stepIndex: 0 }))).toEqual({ type: "select", stepIndex: 2 });
  });
});

describe("fluxo com as sequências cadastradas", () => {
  it.each([1, 2] as const)("encadeia a conclusão dos quatro grupos até o primeiro passo do modo %i", (mode) => {
    const projectSteps = getSteps("color", mode);
    const preparationIndex = projectSteps.findIndex((step) => step.isPreparation);
    const groups = groupPreparationParts(projectSteps[preparationIndex].preparationParts ?? []);
    let preparation = createPreparationState();
    let progress = { stepIndex: preparationIndex, rewardVersion: 0 };

    groups.forEach((group, groupIndex) => {
      const units = getGroupUnitIds(group);
      units.forEach((unitId, index) => {
        preparation = updatePreparationState(preparation, { type: "toggle", unitId }, groups, true);
        expect(preparation.completionVersion).toBe(groupIndex + (index === units.length - 1 ? 1 : 0));
      });
      const decision = decideNextStep(createContext({
        steps: projectSteps, stepIndex: progress.stepIndex, mode,
        requirePreparationConfirmation: true,
        preparation: { groupIndex: preparation.groupIndex, groupCount: groups.length,
          groupComplete: isPreparationGroupComplete(group, preparation.checkedUnitIds) },
      }));
      expect(decision.type).toBe(groupIndex < groups.length - 1 ? "next-group" : "advance");
      if (decision.type === "next-group") {
        preparation = updatePreparationState(preparation, { type: "next" }, groups, true);
        expect(preparation.groupIndex).toBe(groupIndex + 1);
      } else if (decision.type === "advance") {
        progress = updateAssemblyProgress(progress, decision);
      }
    });

    expect(progress.stepIndex).toBe(2);
    expect(projectSteps[progress.stepIndex].isPreparation).toBeFalsy();
    expect(preparation.checkedUnitIds.size).toBe(31);
    expect(preparation.completionVersion).toBe(4);
    // A volta não produz uma nova conclusão que faria o guia avançar outra vez.
    preparation = updatePreparationState(preparation, { type: "previous" }, groups, true);
    expect(preparation.completionVersion).toBe(4);
    expect(isPreparationGroupComplete(groups[preparation.groupIndex], preparation.checkedUnitIds)).toBe(true);
  });

  it.each([
    ["color", 1, 28], ["color", 2, 26], ["color", 3, 15],
    ["excavator", 1, 5], ["excavator", 2, 4], ["excavator", 3, 3],
  ] as const)("percorre %s no Modo %i sem exigir marcações para testes", (projectId, mode, expectedRewards) => {
    const projectSteps = getSteps(projectId, mode);
    const groups = groupPreparationParts(projectSteps.find((step) => step.isPreparation)?.preparationParts ?? []);
    let preparation = createPreparationState();
    let progress = createAssemblyProgress();
    let completed = false;
    let groupAdvances = 0;
    for (let index = 0; index < projectSteps.length + groups.length; index++) {
      const decision = decideNextStep(createContext({
        steps: projectSteps, stepIndex: progress.stepIndex, mode,
        preparation: {
          groupIndex: preparation.groupIndex,
          groupCount: groups.length,
          groupComplete: isPreparationGroupComplete(groups[preparation.groupIndex] ?? [], preparation.checkedUnitIds),
        },
      }));
      expect(decision.type).not.toBe("blocked");
      if (decision.type === "complete") {
        completed = true;
        break;
      }
      if (decision.type === "next-group") {
        preparation = updatePreparationState(preparation, { type: "next" }, groups, false);
        groupAdvances++;
      } else if (decision.type === "advance") {
        progress = updateAssemblyProgress(progress, decision);
      }
    }
    expect(completed).toBe(true);
    expect(progress.stepIndex).toBe(projectSteps.length - 1);
    expect(progress.rewardVersion).toBe(expectedRewards);
    expect(groupAdvances).toBe(Math.max(0, groups.length - 1));
    expect(preparation.checkedUnitIds.size).toBe(0);
    expect(preparation.completionVersion).toBe(0);
  });
});
