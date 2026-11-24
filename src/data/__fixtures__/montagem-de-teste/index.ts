import type { MontagemDescritor } from "../../descritor";

const viga = "/assets/pecas/vigas/viga-3.webp";
const conector = "/assets/pecas/conectores/conector-simples.webp";

export default {
  id: "montagem-de-teste",
  nome: "Viga com conector",
  anos: [6],
  previa: viga,
  pecas: [
    { id: "viga", family: "VIGAS", name: "VIGA", quantity: 1, image: { src: viga, width: 640, height: 640 } },
    { id: "conector", family: "CONECTORES", name: "CONECTOR", quantity: 1, image: { src: conector, width: 640, height: 640 } },
  ],
  passosModo1: [
    { sourceFile: "viga", title: "POSICIONE A VIGA", image: viga, pecas: [["viga", 1]] },
    { sourceFile: "conector", title: "ENCAIXE O CONECTOR", image: conector, pecas: [["conector", 1]] },
  ],
  grupos: {
    2: [{ throughSource: "viga" }, { throughSource: "conector" }],
    3: [{ throughSource: "conector", title: "MONTE O CONJUNTO" }],
  },
  guias: { viga: { width: 640, height: 640 } },
} as const satisfies MontagemDescritor;
