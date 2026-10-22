import { describe, expect, it } from "vitest";
import { getSteps } from "../data/projects";
import type { Step } from "../domain/models";
import {
  createPreparationState, groupPreparationParts, isPreparationGroupComplete,
  updatePreparationState,
} from "../domain/preparation";
import { countAssemblySteps } from "../domain/progress";
import {
  createAssemblyProgress, decideNextStep, decidePreviousStep, decideSelectStep,
  getAssemblyFlowStatus, updateAssemblyProgress, type AssemblyFlowContext,
} from "./assemblyFlow";

const steps: Step[] = [
  { title: "PRÉVIA", text: "", isPreview: true },
  { title: "PEÇAS", text: "", isPreparation: true },
  { title: "PRIMEIRO ENCAIXE", text: "" },
  { title: "ÚLTIMO ENCAIXE", text: "" },
];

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

describe("decisões de avanço", () => {
  it("avança a prévia sem solicitar reforço positivo", () => {
    expect(decideNextStep(createContext({ stepIndex: 0 }))).toEqual({ type: "advance", reward: false });
  });

  it("avança um encaixe solicitando reforço positivo", () => {
    expect(decideNextStep(createContext())).toEqual({ type: "advance", reward: true });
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

describe("fluxo com as sequências cadastradas", () => {
  it.each([
    ["color", 1], ["color", 2], ["color", 3],
    ["excavator", 1], ["excavator", 2], ["excavator", 3],
  ] as const)("percorre %s no Modo %i sem exigir marcações para testes", (projectId, mode) => {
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
    expect(progress.rewardVersion).toBe(countAssemblySteps(projectSteps) - 1);
    expect(groupAdvances).toBe(Math.max(0, groups.length - 1));
    expect(preparation.checkedUnitIds.size).toBe(0);
    expect(preparation.completionVersion).toBe(0);
  });
});
