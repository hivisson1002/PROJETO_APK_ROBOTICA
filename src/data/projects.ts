import { MODE_DETAILS, MODE_ORDER } from "../domain/modes";
import { countAssemblySteps } from "../domain/progress";
import type { Mode, ProjectId } from "../domain/models";
import type { ModeOption, Project, ProjectCard, Step } from "../presentation/types";
import { COLOR_PREPARATION_PARTS } from "./preparationParts";
import { COLOR_MODE_1_ASSEMBLY_STEPS, UPDATED_COLOR_PREVIEW } from "./colorUpdatedSteps";
import { COLOR_CONCISE_ASSEMBLY_STEPS } from "./colorConciseSteps";
import { COLOR_INTERMEDIATE_ASSEMBLY_STEPS } from "./colorIntermediateSteps";

export const PROJECT_DATA: Record<ProjectId, Project> = {
  excavator: { name: "Escavadeira", icon: "🏗️", previewPosition: "0 0" },
  harvester: { name: "Colheitadeira", icon: "🚜", previewPosition: "100% 0" },
  transport: { name: "Transportando", icon: "🚚", previewPosition: "0 100%" },
  color: { name: "Disco de Newton", icon: "🎨", previewPosition: "100% 100%", previewImage: UPDATED_COLOR_PREVIEW },
};

export const PROJECT_CARDS: readonly ProjectCard[] = [
  { id: "excavator", artClass: "excavator", enabled: true },
  { id: "harvester", artClass: "harvester", enabled: false },
  { id: "transport", artClass: "transport", enabled: false },
  { id: "color", artClass: "color-machine", enabled: true },
];

const stepsByMode: Record<Mode, Step[]> = {
  3: [
    {
      title: "Monte a base",
      text: "Una as duas vigas azuis e coloque os quatro conectores.",
      parts: [["2 vigas azuis", "#176dcc"], ["4 conectores", "#1b1b1b", true]],
      stage: 2,
    },
    {
      title: "Fixe a coluna",
      text: "Encaixe a viga branca no centro da base.",
      parts: [["1 viga branca", "#f4f2dc"], ["2 pinos vermelhos", "#e32e2a", true]],
      stage: 4,
    },
    {
      title: "Monte o braço",
      text: "Prenda as vigas do braço e a pá azul.",
      parts: [["2 vigas longas", "#f4f2dc"], ["1 pá azul", "#176dcc"]],
      stage: 6,
    },
    {
      title: "Confira a montagem",
      text: "Compare com a imagem e verifique se todas as peças estão firmes.",
      parts: [["Modelo completo", "#ffc619"]],
      stage: 8,
    },
  ],
  2: [
    {
      title: "Una as vigas da base",
      text: "Alinhe os furos e coloque os dois primeiros conectores.",
      parts: [["2 vigas azuis", "#176dcc"], ["2 conectores", "#1b1b1b", true]],
      stage: 2,
      hint: true,
    },
    {
      title: "Complete a base",
      text: "Coloque os outros conectores nas posições destacadas.",
      parts: [["2 conectores", "#1b1b1b", true], ["4 rodas", "#252525", true]],
      stage: 3,
      hint: true,
    },
    {
      title: "Encaixe a coluna",
      text: "Posicione a coluna branca no centro e pressione até fixar.",
      parts: [["1 viga branca", "#f4f2dc"], ["2 pinos vermelhos", "#e32e2a", true]],
      stage: 4,
      hint: true,
    },
    {
      title: "Prenda o braço",
      text: "Siga a seta e conecte o braço na parte superior da coluna.",
      parts: [["2 vigas longas", "#f4f2dc"], ["1 eixo", "#333", true]],
      stage: 6,
      hint: true,
    },
    {
      title: "Instale a pá",
      text: "Encaixe a pá azul na ponta e confira a montagem.",
      parts: [["1 pá azul", "#176dcc"], ["Modelo completo", "#ffc619"]],
      stage: 8,
      hint: true,
    },
  ],
  1: [
    {
      title: "Pegue uma viga azul",
      text: "Coloque a primeira viga na horizontal, como na imagem.",
      parts: [["1 viga azul", "#176dcc"]],
      stage: 1,
      hint: true,
    },
    {
      title: "Coloque o primeiro conector",
      text: "Insira o conector no furo marcado em vermelho.",
      parts: [["1 conector", "#1b1b1b", true]],
      stage: 2,
      hint: true,
    },
    {
      title: "Junte a segunda viga",
      text: "Alinhe a segunda viga e pressione devagar.",
      parts: [["1 viga azul", "#176dcc"], ["1 conector", "#1b1b1b", true]],
      stage: 3,
      hint: true,
    },
    {
      title: "Monte a coluna",
      text: "Encaixe primeiro a base da coluna e depois coloque os pinos vermelhos.",
      parts: [["1 viga branca", "#f4f2dc"], ["2 pinos vermelhos", "#e32e2a", true]],
      stage: 4,
      hint: true,
    },
    {
      title: "Monte o braço em duas partes",
      text: "Una as duas vigas longas. Depois conecte a pá azul na ponta.",
      parts: [["2 vigas longas", "#f4f2dc"], ["1 pá azul", "#176dcc"]],
      stage: 6,
      hint: true,
    },
    {
      title: "Faça a verificação final",
      text: "Veja cada encaixe, gire as rodas e confirme se a pá se movimenta.",
      parts: [["Modelo completo", "#ffc619"]],
      stage: 8,
      hint: true,
    },
  ],
};

const colorPreviewStep: Step = {
  title: "Conheça a montagem pronta",
  text: "Observe como a montagem ficará antes de começar.",
  parts: [],
  image: UPDATED_COLOR_PREVIEW,
  imageAlt: "Modelo final da montagem Disco de Newton",
  isPreview: true,
};

const colorPreparationStep: Step = {
  title: "SEPARE AS PEÇAS",
  text: "Localize as peças do grupo e marque cada unidade que encontrou antes de continuar.",
  parts: [],
  isPreparation: true,
  preparationParts: COLOR_PREPARATION_PARTS,
};

const colorIntermediateSteps: Step[] = [
  { ...colorPreviewStep },
  { ...colorPreparationStep },
  ...COLOR_INTERMEDIATE_ASSEMBLY_STEPS,
];

const colorConciseSteps: Step[] = [
  { ...colorPreviewStep },
  ...COLOR_CONCISE_ASSEMBLY_STEPS,
];

const colorDetailedSteps: Step[] = [
  { ...colorPreviewStep },
  { ...colorPreparationStep },
  ...COLOR_MODE_1_ASSEMBLY_STEPS,
];

const projectSteps: Partial<Record<ProjectId, Record<Mode, Step[]>>> = {
  color: {
    1: colorDetailedSteps,
    2: colorIntermediateSteps,
    3: colorConciseSteps,
  },
};

export function getSteps(project: ProjectId, mode: Mode): Step[] {
  return projectSteps[project]?.[mode] ?? stepsByMode[mode];
}

export function getModeOptions(project: ProjectId): ModeOption[] {
  return MODE_ORDER.map((mode) => ({
    mode,
    ...MODE_DETAILS[mode],
    stepCount: countAssemblySteps(getSteps(project, mode)),
  }));
}
