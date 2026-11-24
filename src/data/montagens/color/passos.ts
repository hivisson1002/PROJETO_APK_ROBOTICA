import type { PassoMontagemDescritor } from "../../descritor";

const assetRoot = "/assets/montagens/color/passos-atualizados";
type DefinicaoPasso = Pick<PassoMontagemDescritor, "title" | "isCheck" | "orientationDemo" | "pecas"> & {
  source?: string;
};

// Os nomes dos arquivos de origem são preservados para rastrear a sequência.
// Conferências e mudanças de ângulo não solicitam novamente peças já utilizadas.
const definitions: readonly DefinicaoPasso[] = [
  { source: "1", title: "PEGUE A VIGA DE 9 FUROS", pecas: [["white-beam-9", 1]] },
  { source: "2", title: "ENCAIXE O PRIMEIRO CONECTOR AZUL", pecas: [["blue-pin", 1]] },
  { source: "3", title: "CONFIRA O PRIMEIRO CONECTOR", isCheck: true },
  { source: "4", title: "ENCAIXE O SEGUNDO CONECTOR AZUL", pecas: [["blue-pin", 1]] },
  { source: "5", title: "CONFIRA O SEGUNDO CONECTOR", isCheck: true },
  { source: "6", title: "ENCAIXE O TERCEIRO CONECTOR POR BAIXO", pecas: [["blue-pin", 1]] },
  { source: "7", title: "CONFIRA OS TRÊS CONECTORES", isCheck: true },
  { source: "8", title: "POSICIONE O EIXO 8 E A BUCHA 1/2", pecas: [["axle-8", 1], ["yellow-bush", 1]] },
  { source: "9", title: "CONFIRA O EIXO E A BUCHA", isCheck: true },
  { source: "10", title: "ENCAIXE A PRIMEIRA VIGA DE 3 FUROS", pecas: [["white-beam-3", 1]] },
  { source: "11", title: "CONFIRA A VIGA CURTA", isCheck: true },
  { source: "12", title: "ENCAIXE O PRIMEIRO CONECTOR PRETO", pecas: [["black-pin", 1]] },
  { source: "13", title: "CONFIRA O CONECTOR NA VIGA CURTA", isCheck: true },
  { source: "15", title: "ENCAIXE O SEGUNDO CONECTOR PRETO", pecas: [["black-pin", 1]] },
  { source: "16", title: "CONFIRA O SEGUNDO CONECTOR PRETO", isCheck: true },
  { source: "17", title: "ENCAIXE O TERCEIRO CONECTOR PRETO", pecas: [["black-pin", 1]] },
  { source: "18", title: "CONFIRA OS CONECTORES PRETOS", isCheck: true },
  { source: "19", title: "VIRE O CONJUNTO: EIXO PARA CIMA", orientationDemo: {
    before: imageAsset("18"), after: `${assetRoot}/orientacao-depois.webp`, rotation: "spin",
    beforeCaption: "ANTES DE VIRAR", afterCaption: "EIXO PARA CIMA",
    beforeAlt: "CONJUNTO ANTES DE VIRAR, COM O EIXO PARA BAIXO",
    afterAlt: "MESMO CONJUNTO APÓS VIRAR, COM O EIXO PARA CIMA",
  } },
  { source: "20", title: "ENCAIXE A ENGRENAGEM DE 8 DENTES", pecas: [["small-gear", 1]] },
  { source: "20-1", title: "CONFIRA A ENGRENAGEM PEQUENA", isCheck: true },
  { source: "21", title: "PREPARE O EIXO 4 E A ENGRENAGEM", pecas: [["axle-4", 1], ["large-gear", 1]] },
  { source: "22", title: "CONFIRA O EIXO NO CENTRO DA ENGRENAGEM", isCheck: true },
  { source: "23", title: "ENCAIXE O CONJUNTO DA ENGRENAGEM" },
  { source: "24", title: "CONFIRA O ENCAIXE DA ENGRENAGEM", isCheck: true },
  { source: "25", title: "ENCAIXE A SEGUNDA VIGA DE 3 FUROS", pecas: [["white-beam-3", 1]] },
  { source: "26", title: "CONFIRA A SEGUNDA VIGA CURTA", isCheck: true },
  { source: "27", title: "ENCAIXE O ÚLTIMO CONECTOR PRETO", pecas: [["black-pin", 1]] },
  { source: "28", title: "CONFIRA O ÚLTIMO CONECTOR", isCheck: true },
  { source: "29", title: "ENCAIXE A VIGA DE 7 FUROS", pecas: [["white-beam-7", 1]] },
  { source: "30", title: "CONFIRA A VIGA SUPERIOR", isCheck: true },
  { source: "31", title: "ENCAIXE A SEGUNDA BUCHA 1/2", pecas: [["yellow-bush", 1]] },
  { source: "32", title: "CONFIRA A BUCHA NO EIXO", isCheck: true },
  { source: "32-1", title: "ENCAIXE A SEGUNDA ENGRENAGEM GRANDE", pecas: [["large-gear", 1]] },
  { source: "33", title: "CONFIRA AS DUAS ENGRENAGENS", isCheck: true },
  { source: "34", title: "ENCAIXE A PRIMEIRA BUCHA CINZA", pecas: [["gray-spacer", 1]] },
  { source: "35", title: "CONFIRA A PRIMEIRA BUCHA CINZA", isCheck: true },
  { source: "36", title: "ENCAIXE A SEGUNDA BUCHA CINZA", pecas: [["gray-spacer", 1]] },
  { source: "37", title: "CONFIRA AS BUCHAS CINZA", isCheck: true },
  // Entre os antigos passos 38 e 39 do app (arquivos 37 e 38).
  // A vista é espelhada durante o giro: não antecipa os eixos vermelhos do encaixe.
  { title: "GIRE PARA OBSERVAR O OUTRO LADO", orientationDemo: {
    before: imageAsset("37"), after: imageAsset("37"), rotation: "flip",
    beforeCaption: "POSIÇÃO INICIAL", afterCaption: "OUTRO LADO DO CONJUNTO",
    beforeAlt: "MONTAGEM COM AS BUCHAS CINZA E AS DUAS ENGRENAGENS, ANTES DO GIRO",
    afterAlt: "VISTA ESPELHADA DA MESMA MONTAGEM APÓS O GIRO HORIZONTAL, SEM NOVAS PEÇAS",
  } },
  { source: "38", title: "ENCAIXE DOIS EIXOS VERMELHOS", pecas: [["red-pin", 2]] },
  { source: "39", title: "CONFIRA OS PRIMEIROS EIXOS VERMELHOS", isCheck: true },
  { source: "40", title: "ENCAIXE OS OUTROS DOIS EIXOS VERMELHOS", pecas: [["red-pin", 2]] },
  { source: "41", title: "CONFIRA OS QUATRO EIXOS VERMELHOS", isCheck: true },
  { source: "42", title: "ENCAIXE DUAS VIGAS AZUIS EM L", pecas: [["blue-arm", 2]] },
  { source: "43", title: "CONFIRA AS DUAS VIGAS AZUIS", isCheck: true },
  { source: "44", title: "ENCAIXE AS OUTRAS DUAS VIGAS AZUIS", pecas: [["blue-arm", 2]] },
  { source: "45", title: "CONFIRA OS QUATRO BRAÇOS", isCheck: true },
  { source: "45_1", title: "OBSERVE OS BRAÇOS POR OUTRO ÂNGULO", isCheck: true },
  { source: "46", title: "ENCAIXE O CONJUNTO NA UNIDADE PRINCIPAL", pecas: [["main-unit", 1]] },
  { source: "47", title: "CONFIRA O CONJUNTO NA UNIDADE", isCheck: true },
  { source: "48", title: "POSICIONE O ADAPTADOR BRANCO", pecas: [["white-module", 1]] },
  { source: "48_1", title: "OBSERVE O ENCAIXE LATERAL DO ADAPTADOR", isCheck: true },
  { source: "49", title: "CONFIRA O ADAPTADOR ENCAIXADO", isCheck: true },
  { source: "50", title: "ENCAIXE O MOTOR E ORGANIZE O CABO", pecas: [["motor", 1]] },
  { source: "51", title: "CONFIRA A MONTAGEM COMPLETA", isCheck: true },
];

function imageAsset(source: string): string {
  const name = source.replace(/^(\d+)/, (number) => number.padStart(2, "0")).replace("_", "-");
  return `${assetRoot}/passo-${name}.webp`;
}

export const previa = imageAsset("51");

export const passosModo1: readonly PassoMontagemDescritor[] = definitions.map(({ source, ...passo }, index) => ({
  ...passo,
  sourceFile: source ? `${source}.${source === "19" ? "mp4" : "png"}` : undefined,
  image: source && !passo.orientationDemo ? imageAsset(source) : undefined,
  pinchHintModes: [40, 42, 49, 54].includes(index + 1) ? [1] : undefined,
  assemblyContext: source === "21" || source === "22" ? {
    image: imageAsset("20-1"),
    imageAlt: "MONTAGEM DO PASSO 20, SEPARADA DO CONJUNTO PREPARADO NESTE PASSO",
    modes: [1],
  } : undefined,
}));
