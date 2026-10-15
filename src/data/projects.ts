import { MODE_DETAILS, MODE_ORDER } from "../domain/modes";
import { countAssemblySteps } from "../domain/progress";
import type { Mode, ModeOption, Project, ProjectCard, ProjectId, Step } from "../types";
import { COLOR_PREPARATION_PARTS } from "./preparationParts";

export const PROJECT_DATA: Record<ProjectId, Project> = {
  excavator: { name: "Escavadeira", icon: "🏗️", previewPosition: "0 0" },
  harvester: { name: "Colheitadeira", icon: "🚜", previewPosition: "100% 0" },
  transport: { name: "Transportando", icon: "🚚", previewPosition: "0 100%" },
  color: { name: "Disco de Newton", icon: "🎨", previewPosition: "100% 100%" },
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

const colorAssets = "/assets/montagens/o-que-e-cor/nivel-2";
const colorConciseAssets = "/assets/montagens/o-que-e-cor/nivel-1";
const colorDetailedAssets = "/assets/montagens/o-que-e-cor/nivel-3";
const colorAssetRevision = "20260903-33";

const colorAsset = (fileName: string) =>
  `${colorAssets}/otimizadas/${fileName}?v=${colorAssetRevision}`;
const colorConciseAsset = (fileName: string) =>
  `${colorConciseAssets}/${fileName}?v=${colorAssetRevision}`;
const colorDetailedAsset = (fileName: string) =>
  `${colorDetailedAssets}/${fileName}?v=${colorAssetRevision}`;

const colorStepsWithSizeReference = new Set([1, 2, 3, 5, 6, 12]);

const colorAssemblyStepDefinitions: Step[] = [
  {
    title: "Prepare a primeira viga",
    text: "Insira os três pinos azuis nos furos indicados da viga branca.",
    parts: [["3 pinos azuis", "#176dcc", true], ["1 viga branca de 9 furos", "#f4f2dc"]],
  },
  {
    title: "Encaixe a viga curta",
    text: "Pressione a viga branca curta sobre os dois pinos da extremidade.",
    parts: [["1 viga branca curta", "#f4f2dc"]],
  },
  {
    title: "Coloque o eixo vertical",
    text: "Passe o eixo preto pelo furo destacado e coloque o limitador amarelo.",
    parts: [["1 eixo preto longo", "#222222"], ["1 limitador amarelo", "#ffd21c", true]],
  },
  {
    title: "Adicione os conectores",
    text: "Encaixe os três conectores pretos nos furos mostrados pela ilustração.",
    parts: [["3 conectores pretos", "#242424", true]],
  },
  {
    title: "Encaixe a primeira engrenagem",
    text: "Posicione a engrenagem e o eixo na base seguindo a seta.",
    parts: [["1 eixo preto curto", "#222222"], ["1 engrenagem grande", "#aeb4b7", true]],
  },
  {
    title: "Complete o outro lado",
    text: "Encaixe a segunda viga branca curta sobre os pinos azuis.",
    parts: [["1 viga branca curta", "#f4f2dc"]],
  },
  {
    title: "Coloque o último conector",
    text: "Insira o conector preto no furo contornado em vermelho.",
    parts: [["1 conector preto", "#242424", true]],
  },
  {
    title: "Atravesse a viga longa",
    text: "Posicione a viga branca longa sobre a estrutura e pressione nos encaixes destacados.",
    parts: [["1 viga branca longa", "#f4f2dc"]],
  },
  {
    title: "Fixe o limitador",
    text: "Deslize o limitador amarelo pelo eixo vertical até a posição mostrada.",
    parts: [["1 limitador amarelo", "#ffd21c", true]],
  },
  {
    title: "Instale a segunda engrenagem",
    text: "Passe a engrenagem grande pelo eixo e abaixe até o ponto indicado.",
    parts: [["1 engrenagem grande", "#aeb4b7", true]],
  },
  {
    title: "Adicione os espaçadores",
    text: "Coloque os dois espaçadores cinza no eixo central, um de cada vez.",
    parts: [["2 espaçadores cinza", "#aeb4b7", true]],
  },
  {
    title: "Monte os quatro braços",
    text: "Coloque um pino vermelho em cada braço azul e encaixe os quatro braços ao redor do eixo.",
    parts: [["4 braços azuis", "#176dcc"], ["4 pinos vermelhos", "#e32e2a", true]],
  },
  {
    title: "Encaixe na unidade",
    text: "Alinhe a estrutura com os furos superiores da unidade laranja e pressione com cuidado.",
    parts: [["1 unidade principal", "#dc8c50"]],
  },
  {
    title: "Conecte o módulo branco",
    text: "Fixe o módulo branco na lateral e organize o cabo como mostra a imagem.",
    parts: [["1 módulo branco com cabo", "#f4f2dc"]],
  },
  {
    title: "Instale o motor",
    text: "Posicione o motor cinza e o conector na lateral. Confira os cabos antes de concluir.",
    parts: [["1 motor cinza", "#777d80"], ["1 conector cinza", "#555b5e"]],
  },
];

const colorAssemblySteps: Step[] = colorAssemblyStepDefinitions.map((step, index) => {
  const number = String(index + 1).padStart(2, "0");
  // Os passos 2 e 6 usam as mesmas peças e a mesma referência de tamanho.
  const referenceNumber = index === 5 ? "02" : number;
  return {
    ...step,
    partsImage: colorAsset(`passo-${referenceNumber}-pecas.png`),
    sizeImage: colorStepsWithSizeReference.has(index + 1)
      ? colorAsset(`passo-${referenceNumber}-tamanho.png`)
      : "",
    image: colorAsset(`passo-${number}-montagem.png`),
    imageAlt: `Ilustração da montagem Disco de Newton no passo ${index + 1}`,
  };
});

const colorGuidedSteps: Step[] = [
  {
    title: "Conheça a montagem pronta",
    text: "Observe como a montagem ficará antes de começar.",
    parts: [],
    image: colorAsset("pre-passo-montagem-pronta.png"),
    imageAlt: "Modelo final da montagem Disco de Newton",
    isPreview: true,
  },
  {
    title: "SEPARE AS PEÇAS",
    text: "Localize as peças do grupo e marque cada unidade que encontrou antes de continuar.",
    parts: [],
    image: colorAsset("inventario-completo-transparente.png"),
    imageAlt: "Todas as peças utilizadas na montagem Disco de Newton",
    isPreparation: true,
    preparationParts: COLOR_PREPARATION_PARTS,
  },
  ...colorAssemblySteps,
];

const colorConciseSteps: Step[] = [
  { ...colorGuidedSteps[0] },
  ...colorAssemblySteps.slice(0, 12),
  {
    ...colorAssemblySteps[14],
    title: "Finalize a montagem",
    text: "Encaixe a estrutura na unidade e conecte o módulo e o motor.",
    parts: [],
    partsImage: colorConciseAsset("passo-13-pecas-finais.png"),
    sizeImage: "",
    image: colorAsset("passo-15-montagem.png"),
    imageAlt: "Montagem final do Disco de Newton com a unidade, o módulo e o motor",
  },
];

const colorDetailedSteps: Step[] = [
  { ...colorGuidedSteps[0] },
  { ...colorGuidedSteps[1] },
  ...colorAssemblySteps.slice(0, 3),
  {
    title: "Monte o eixo da engrenagem",
    text: "Passe o eixo preto pelo centro da engrenagem, seguindo a ordem 1 e 2.",
    parts: [],
    sizeImage: colorAsset("passo-05-tamanho.png"),
    image: colorDetailedAsset("passo-04-monte-eixo-engrenagem.png"),
    imageAlt: "Microetapa para encaixar o eixo preto no centro da engrenagem",
    isMicroStep: true,
  },
  colorAssemblySteps[3],
  {
    ...colorAssemblySteps[4],
    title: "Encaixe o conjunto da engrenagem",
    text: "Encaixe o conjunto preparado e coloque a peça cinza mostrada acima.",
    parts: [],
    partsImage: colorDetailedAsset("passo-06-peca-encaixe.png"),
    sizeImage: "",
  },
  ...colorAssemblySteps.slice(5, 11),
  {
    title: "Prepare os quatro braços",
    text: "Coloque um pino vermelho em cada braço azul, seguindo a ordem 1 e 2.",
    parts: [],
    partsImage: colorAsset("passo-12-pecas.png"),
    sizeImage: colorAsset("passo-12-tamanho.png"),
    image: colorDetailedAsset("passo-13-prepare-quatro-bracos.png"),
    imageAlt: "Microetapa para colocar um pino vermelho em cada braço azul",
    isMicroStep: true,
  },
  {
    ...colorAssemblySteps[11],
    title: "Encaixe os quatro braços",
    text: "Encaixe os quatro braços preparados ao redor do eixo central.",
    parts: [],
    partsImage: "",
    sizeImage: "",
    image: colorDetailedAsset("passo-14-encaixe-quatro-bracos.png"),
    imageAlt: "Encaixe dos quatro braços azuis ao redor do eixo central",
  },
  ...colorAssemblySteps.slice(12),
];

const projectSteps: Partial<Record<ProjectId, Record<Mode, Step[]>>> = {
  color: {
    1: colorDetailedSteps,
    2: colorGuidedSteps,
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
