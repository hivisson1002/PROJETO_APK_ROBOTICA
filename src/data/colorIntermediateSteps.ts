import { COLOR_UPDATED_ASSEMBLY_STEPS } from "./colorUpdatedSteps";
import { groupAssemblySteps, type AssemblyStepGroup } from "./groupAssemblySteps";

// Modo 2: ações menores que no Modo 3, sem todas as conferências do Modo 1.
const groups: readonly AssemblyStepGroup[] = [
  {
    throughSource: "1.png", title: "PEGUE A VIGA DE 9 FUROS",
    text: "SEPARE A VIGA DE 9 FUROS E POSICIONE COMO NA IMAGEM.",
  },
  {
    throughSource: "3.png", title: "ENCAIXE O PRIMEIRO CONECTOR AZUL",
    text: "ENCAIXE UM CONECTOR AZUL NA VIGA, NA POSIÇÃO MOSTRADA.",
  },
  {
    throughSource: "5.png", title: "ENCAIXE O SEGUNDO CONECTOR AZUL",
    text: "ENCAIXE O SEGUNDO CONECTOR AZUL, COMO NA IMAGEM.",
  },
  {
    throughSource: "7.png", title: "ENCAIXE O TERCEIRO CONECTOR POR BAIXO",
    text: "ENCAIXE O TERCEIRO CONECTOR AZUL POR BAIXO DA VIGA.",
  },
  {
    throughSource: "9.png", title: "COLOQUE O EIXO 8 E A BUCHA 1/2",
    text: "POSICIONE O EIXO 8 E ENCAIXE A BUCHA 1/2 COMO NA IMAGEM.",
  },
  {
    throughSource: "11.png", title: "ENCAIXE A PRIMEIRA VIGA DE 3 FUROS",
    text: "ENCAIXE A VIGA DE 3 FUROS NOS CONECTORES, COMO NA IMAGEM.",
  },
  {
    throughSource: "13.png", title: "ENCAIXE O PRIMEIRO CONECTOR PRETO",
    text: "COLOQUE O PRIMEIRO CONECTOR PRETO NO FURO MOSTRADO.",
  },
  {
    throughSource: "16.png", title: "ENCAIXE O SEGUNDO CONECTOR PRETO",
    text: "COLOQUE O SEGUNDO CONECTOR PRETO NA VIGA CURTA.",
  },
  {
    throughSource: "18.png", title: "ENCAIXE O TERCEIRO CONECTOR PRETO",
    text: "COLOQUE O TERCEIRO CONECTOR PRETO E COMPARE COM A IMAGEM.",
  },
  {
    throughSource: "20-1.png", title: "ENCAIXE A ENGRENAGEM DE 8 DENTES",
    text: "VIRE O CONJUNTO COM O EIXO PARA CIMA. ENCAIXE A ENGRENAGEM PEQUENA.",
  },
  {
    throughSource: "22.png", title: "PREPARE O EIXO 4 COM A ENGRENAGEM",
    text: "ENCAIXE O EIXO 4 NO CENTRO DA ENGRENAGEM DE 40 DENTES.",
  },
  {
    throughSource: "24.png", title: "ENCAIXE O CONJUNTO DA ENGRENAGEM",
    text: "ENCAIXE NA ESTRUTURA O CONJUNTO QUE ACABOU DE PREPARAR.",
  },
  {
    throughSource: "26.png", title: "ENCAIXE A SEGUNDA VIGA DE 3 FUROS",
    text: "ENCAIXE A SEGUNDA VIGA CURTA NA POSIÇÃO MOSTRADA.",
  },
  {
    throughSource: "28.png", title: "ENCAIXE O ÚLTIMO CONECTOR PRETO",
    text: "COLOQUE O ÚLTIMO CONECTOR PRETO NA VIGA CURTA.",
  },
  {
    throughSource: "30.png", title: "ENCAIXE A VIGA DE 7 FUROS",
    text: "POSICIONE A VIGA DE 7 FUROS SOBRE A ESTRUTURA E ENCAIXE.",
  },
  {
    throughSource: "32.png", title: "ENCAIXE A SEGUNDA BUCHA 1/2",
    text: "COLOQUE A BUCHA 1/2 NO EIXO CENTRAL, COMO NA IMAGEM.",
  },
  {
    throughSource: "33.png", title: "ENCAIXE A SEGUNDA ENGRENAGEM GRANDE",
    text: "ENCAIXE A ENGRENAGEM DE 40 DENTES NO EIXO CENTRAL.",
  },
  {
    throughSource: "35.png", title: "COLOQUE A PRIMEIRA BUCHA CINZA",
    text: "ENCAIXE UMA BUCHA CINZA NO EIXO CENTRAL.",
  },
  {
    throughSource: "37.png", title: "COLOQUE A SEGUNDA BUCHA CINZA",
    text: "ENCAIXE A OUTRA BUCHA CINZA E COMPARE COM A IMAGEM.",
  },
  {
    throughSource: "39.png", title: "ENCAIXE DOIS EIXOS VERMELHOS",
    text: "VIRE O CONJUNTO PARA O OUTRO LADO. ENCAIXE DOIS EIXOS VERMELHOS.",
  },
  {
    throughSource: "41.png", title: "ENCAIXE OS OUTROS DOIS EIXOS VERMELHOS",
    text: "COLOQUE OS OUTROS DOIS EIXOS VERMELHOS NAS POSIÇÕES MOSTRADAS.",
  },
  {
    throughSource: "43.png", title: "ENCAIXE DUAS VIGAS AZUIS EM L",
    text: "ENCAIXE DUAS VIGAS AZUIS EM L NOS EIXOS VERMELHOS.",
  },
  {
    throughSource: "45.png", title: "ENCAIXE AS OUTRAS DUAS VIGAS AZUIS",
    text: "ENCAIXE AS OUTRAS DUAS VIGAS AZUIS EM L, COMO NA IMAGEM.",
  },
  {
    throughSource: "45_1.png", title: "CONFIRA OS QUATRO BRAÇOS",
    text: "COMPARE OS QUATRO BRAÇOS COM A IMAGEM ANTES DE CONTINUAR.",
  },
  {
    throughSource: "47.png", title: "ENCAIXE NA UNIDADE PRINCIPAL",
    text: "ALINHE O CONJUNTO COM OS FUROS DA UNIDADE PRINCIPAL E ENCAIXE.",
  },
  {
    throughSource: "48.png", title: "ENCAIXE O ADAPTADOR",
    text: "POSICIONE O ADAPTADOR BRANCO NA LATERAL DA UNIDADE E ENCAIXE.",
  },
  {
    throughSource: "49.png", title: "CONFIRA O ADAPTADOR ENCAIXADO",
    text: "OBSERVE A LATERAL E COMPARE O ENCAIXE DO ADAPTADOR COM A IMAGEM.",
  },
  {
    throughSource: "50.png", title: "ENCAIXE O MOTOR E ORGANIZE O CABO",
    text: "ENCAIXE O MOTOR NA LATERAL E ORGANIZE O CABO, COMO NA IMAGEM.",
  },
  {
    throughSource: "51.png", title: "CONFIRA A MONTAGEM COMPLETA",
    text: "COMPARE COM A IMAGEM FINAL E CONFIRA OS ENCAIXES E O CABO ANTES DE CONCLUIR.",
  },
];

export const COLOR_INTERMEDIATE_ASSEMBLY_STEPS = groupAssemblySteps(COLOR_UPDATED_ASSEMBLY_STEPS, groups, {
  includeOrientationTransitions: true,
});
