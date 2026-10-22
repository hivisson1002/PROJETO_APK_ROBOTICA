import { COLOR_UPDATED_ASSEMBLY_STEPS } from "./colorUpdatedSteps";
import { groupAssemblySteps, type AssemblyStepGroup } from "./groupAssemblySteps";

// Cada grupo abrange um trecho contínuo do catálogo atualizado e usa sua última imagem.
// Agrupamos ações relacionadas, não simplesmente uma imagem a cada três passos.
const groups: readonly AssemblyStepGroup[] = [
  {
    throughSource: "7.png", title: "PREPARE A VIGA COM OS CONECTORES AZUIS",
    text: "ENCAIXE OS TRÊS CONECTORES AZUIS NA VIGA DE 9 FUROS. UM DELES ENTRA POR BAIXO, COMO NA IMAGEM.",
  },
  {
    throughSource: "9.png", title: "COLOQUE O EIXO 8 E A BUCHA 1/2",
    text: "POSICIONE O EIXO 8 E ENCAIXE A BUCHA 1/2 COMO NA IMAGEM.",
  },
  {
    throughSource: "11.png", title: "ENCAIXE A PRIMEIRA VIGA DE 3 FUROS",
    text: "ENCAIXE A PRIMEIRA VIGA DE 3 FUROS NA POSIÇÃO MOSTRADA.",
  },
  {
    throughSource: "18.png", title: "ENCAIXE OS TRÊS CONECTORES PRETOS",
    text: "COLOQUE OS TRÊS CONECTORES PRETOS NOS FUROS DA VIGA CURTA, COMO NA IMAGEM.",
  },
  {
    throughSource: "20-1.png", title: "ENCAIXE A ENGRENAGEM DE 8 DENTES",
    text: "VIRE O CONJUNTO COM O EIXO PARA CIMA. ENCAIXE A ENGRENAGEM PEQUENA COMO NA IMAGEM.",
  },
  {
    throughSource: "24.png", title: "ENCAIXE O EIXO 4 COM A ENGRENAGEM",
    text: "ENCAIXE O EIXO 4 NO CENTRO DA ENGRENAGEM DE 40 DENTES. DEPOIS, ENCAIXE ESSE CONJUNTO NA MONTAGEM.",
  },
  {
    throughSource: "28.png", title: "COMPLETE A BASE COM A VIGA E O CONECTOR",
    text: "ENCAIXE A SEGUNDA VIGA DE 3 FUROS E O ÚLTIMO CONECTOR PRETO.",
  },
  {
    throughSource: "30.png", title: "ENCAIXE A VIGA DE 7 FUROS",
    text: "POSICIONE A VIGA DE 7 FUROS SOBRE A ESTRUTURA E ENCAIXE COMO NA IMAGEM.",
  },
  {
    throughSource: "33.png", title: "ENCAIXE A BUCHA E A SEGUNDA ENGRENAGEM",
    text: "COLOQUE A BUCHA 1/2 NO EIXO E DEPOIS A ENGRENAGEM DE 40 DENTES.",
  },
  {
    throughSource: "37.png", title: "COLOQUE AS DUAS BUCHAS CINZA",
    text: "ENCAIXE AS DUAS BUCHAS CINZA NO EIXO CENTRAL, COMO NA IMAGEM.",
  },
  {
    throughSource: "41.png", title: "ENCAIXE OS QUATRO EIXOS VERMELHOS",
    text: "VIRE O CONJUNTO PARA O OUTRO LADO. COLOQUE OS QUATRO EIXOS VERMELHOS NAS POSIÇÕES MOSTRADAS.",
  },
  {
    throughSource: "45_1.png", title: "ENCAIXE AS QUATRO VIGAS AZUIS EM L",
    text: "ENCAIXE AS QUATRO VIGAS AZUIS EM L NOS EIXOS VERMELHOS, COMO NA IMAGEM.",
  },
  {
    throughSource: "47.png", title: "ENCAIXE NA UNIDADE PRINCIPAL",
    text: "ALINHE O CONJUNTO COM OS FUROS DA UNIDADE PRINCIPAL E ENCAIXE.",
  },
  {
    throughSource: "49.png", title: "ENCAIXE O ADAPTADOR",
    text: "ENCAIXE O ADAPTADOR BRANCO NA LATERAL DA UNIDADE, COMO NA IMAGEM.",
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

export const COLOR_CONCISE_ASSEMBLY_STEPS = groupAssemblySteps(COLOR_UPDATED_ASSEMBLY_STEPS, groups);
