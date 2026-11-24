import type { AxleSizeReference, PreparationPart } from "../../../presentation/types";

// Cópias leves, transparentes e sem as margens vazias das imagens originais.
const pieceImage = (
  fileName: string,
  holeCenters?: PreparationPart["image"]["holeCenters"],
  holeNumberSize?: number,
): PreparationPart["image"] => ({
  src: `/assets/pecas/${fileName}.webp`,
  width: 640,
  height: 640,
  holeCenters,
  holeNumberSize,
});

// As duas vistas compartilham orientação e escala no comparativo.
const shortAxle: AxleSizeReference = {
  length: 4, name: "EIXO CURTO", image: pieceImage("eixos/eixo-4"),
  viewBox: [107, 82, 645, 116], rotation: -27,
};
const longAxle: AxleSizeReference = {
  length: 8, name: "EIXO LONGO", image: pieceImage("eixos/eixo-8"),
  viewBox: [102, 106, 655, 67], rotation: -27,
};
const axleSizeReferences: readonly AxleSizeReference[] = [shortAxle, longAxle];
const whiteBeamColumn = { label: "VIGAS BRANCAS", horizontal: true } as const;
const blueBeamColumn = { label: "VIGAS AZUIS EM L", crop: [16, 144, 612, 352] } as const;

// Tamanho e quantidade são independentes. As quantidades continuam as da montagem atual.
export const COLOR_PREPARATION_PARTS: readonly PreparationPart[] = [
  { id: "white-beam-9", family: "VIGAS", name: "VIGA BRANCA", quantity: 1, sizeLabel: "9 FUROS", preparationBeamColumn: whiteBeamColumn, image: pieceImage("vigas/viga-9", [
    [69, 415], [132, 383], [195, 351], [258, 319], [321, 287],
    [384, 255], [447, 223], [510, 191], [573, 159],
  ]) },
  { id: "white-beam-3", family: "VIGAS", name: "VIGA BRANCA", quantity: 2, sizeLabel: "3 FUROS", imageScale: .6, preparationBeamColumn: whiteBeamColumn, image: pieceImage("vigas/viga-3", [
    [139, 316], [321, 226], [503, 136],
  ], 100) },
  { id: "white-beam-7", family: "VIGAS", name: "VIGA BRANCA", quantity: 1, sizeLabel: "7 FUROS", imageScale: .8, preparationBeamColumn: whiteBeamColumn, image: pieceImage("vigas/viga-7", [
    [76, 402], [157, 361], [239, 319], [320, 278],
    [402, 236], [483, 195], [565, 153],
  ]) },
  { id: "blue-arm", family: "VIGAS", name: "VIGA AZUL EM L", quantity: 4, sizeLabel: "TAMANHO 8", preparationBeamColumn: blueBeamColumn, image: pieceImage("vigas/viga-em-l-8") },

  { id: "axle-8", family: "EIXOS E ENGRENAGENS", name: longAxle.name, quantity: 1, sizeLabel: "TAMANHO 8", image: longAxle.image,
    axleSizeComparison: { length: 8, references: axleSizeReferences } },
  { id: "axle-4", family: "EIXOS E ENGRENAGENS", name: shortAxle.name, quantity: 1, sizeLabel: "TAMANHO 4", image: shortAxle.image,
    axleSizeComparison: { length: 4, references: axleSizeReferences } },
  { id: "large-gear", family: "EIXOS E ENGRENAGENS", name: "ENGRENAGEM", quantity: 2, sizeLabel: "40 DENTES", image: pieceImage("engrenagens/engrenagem-40") },
  { id: "red-pin", family: "EIXOS E ENGRENAGENS", name: "EIXO VERMELHO", quantity: 4, preparationImageScale: .9, image: pieceImage("eixos/eixo-vermelho") },
  { id: "small-gear", family: "EIXOS E ENGRENAGENS", name: "ENGRENAGEM", quantity: 1, sizeLabel: "8 DENTES", imageScale: .35, preparationImageScale: .42, image: pieceImage("engrenagens/engrenagem-8") },

  { id: "blue-pin", family: "CONECTORES E BUCHAS", name: "CONECTOR AZUL", quantity: 3, image: pieceImage("conectores/conector-triplo") },
  { id: "black-pin", family: "CONECTORES E BUCHAS", name: "CONECTOR PRETO", quantity: 4, image: pieceImage("conectores/conector-simples") },
  { id: "yellow-bush", family: "CONECTORES E BUCHAS", name: "BUCHA 1/2", quantity: 2, imageScale: .42, image: pieceImage("conectores/bucha-1") },
  { id: "gray-spacer", family: "CONECTORES E BUCHAS", name: "BUCHA CINZA", quantity: 2, imageScale: .55, image: pieceImage("conectores/bucha") },

  { id: "main-unit", family: "COMPONENTES PRINCIPAIS", name: "UNIDADE PRINCIPAL", quantity: 1, image: pieceImage("componentes/unidade-principal") },
  { id: "white-module", family: "COMPONENTES PRINCIPAIS", name: "ADAPTADOR", quantity: 1, image: pieceImage("componentes/adaptador") },
  { id: "motor", family: "COMPONENTES PRINCIPAIS", name: "MOTOR", quantity: 1, image: pieceImage("componentes/motor") },
];
