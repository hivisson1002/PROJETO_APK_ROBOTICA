import type { PreparationPart } from "../presentation/types";

// Cópias leves, transparentes e sem as margens vazias das imagens originais.
const pieceImage = (
  fileName: string,
  holeCenters?: PreparationPart["image"]["holeCenters"],
): PreparationPart["image"] => ({
  src: `/assets/montagens/o-que-e-cor/pecas/${fileName}`,
  width: 640,
  height: 640,
  holeCenters,
});

// Tamanho e quantidade são independentes. As quantidades continuam as da montagem atual.
export const COLOR_PREPARATION_PARTS: readonly PreparationPart[] = [
  { id: "white-beam-9", family: "VIGAS", name: "VIGA BRANCA", quantity: 1, sizeLabel: "9 FUROS", image: pieceImage("vigas/viga-9.png", [
    [69, 415], [132, 383], [195, 351], [258, 319], [321, 287],
    [384, 255], [447, 223], [510, 191], [573, 159],
  ]) },
  { id: "white-beam-3", family: "VIGAS", name: "VIGA BRANCA", quantity: 2, sizeLabel: "3 FUROS", image: pieceImage("vigas/viga-3.png", [
    [139, 316], [321, 226], [503, 136],
  ]) },
  { id: "white-beam-7", family: "VIGAS", name: "VIGA BRANCA", quantity: 1, sizeLabel: "7 FUROS", image: pieceImage("vigas/viga-7.png", [
    [76, 402], [157, 361], [239, 319], [320, 278],
    [402, 236], [483, 195], [565, 153],
  ]) },
  { id: "blue-arm", family: "VIGAS", name: "VIGA AZUL EM L", quantity: 4, sizeLabel: "TAMANHO 8", image: pieceImage("vigas/viga-em-l-8.png") },

  { id: "axle-8", family: "EIXOS E ENGRENAGENS", name: "EIXO PRETO", quantity: 1, sizeLabel: "TAMANHO 8", image: pieceImage("eixos/eixo-8.png") },
  { id: "axle-4", family: "EIXOS E ENGRENAGENS", name: "EIXO PRETO", quantity: 1, sizeLabel: "TAMANHO 4", image: pieceImage("eixos/eixo-4.png") },
  { id: "large-gear", family: "EIXOS E ENGRENAGENS", name: "ENGRENAGEM", quantity: 2, sizeLabel: "40 DENTES", image: pieceImage("engrenagens/engrenagem-40.png") },
  { id: "red-pin", family: "EIXOS E ENGRENAGENS", name: "EIXO VERMELHO", quantity: 4, image: pieceImage("eixos/eixo-vermelho.png") },
  { id: "small-gear", family: "EIXOS E ENGRENAGENS", name: "ENGRENAGEM", quantity: 1, sizeLabel: "8 DENTES", image: pieceImage("engrenagens/engrenagem-8.png") },

  { id: "blue-pin", family: "CONECTORES E BUCHAS", name: "CONECTOR AZUL", quantity: 3, image: pieceImage("conectores/conector-triplo.png") },
  { id: "black-pin", family: "CONECTORES E BUCHAS", name: "CONECTOR PRETO", quantity: 4, image: pieceImage("conectores/conector-simples.png") },
  { id: "yellow-bush", family: "CONECTORES E BUCHAS", name: "BUCHA 1/2", quantity: 2, image: pieceImage("conectores/bucha-1.png") },
  { id: "gray-spacer", family: "CONECTORES E BUCHAS", name: "BUCHA CINZA", quantity: 2, image: pieceImage("conectores/bucha.png") },

  { id: "main-unit", family: "COMPONENTES PRINCIPAIS", name: "UNIDADE PRINCIPAL", quantity: 1, image: pieceImage("componentes/unidade-principal.png") },
  { id: "white-module", family: "COMPONENTES PRINCIPAIS", name: "ADAPTADOR", quantity: 1, image: pieceImage("componentes/adaptador.png") },
  { id: "motor", family: "COMPONENTES PRINCIPAIS", name: "MOTOR", quantity: 1, image: pieceImage("componentes/motor.png") },
];
