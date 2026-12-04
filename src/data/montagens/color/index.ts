import type { MontagemDescritor } from "../../descritor";
import { gruposModo2 } from "./gruposModo2.ts";
import { gruposModo3 } from "./gruposModo3.ts";
import { guias } from "./guias.ts";
import { passosModo1, previa } from "./passos.ts";
import { COLOR_PREPARATION_PARTS } from "./pecas.ts";

export const discoDeNewton = {
  id: "color",
  nome: "Disco de Newton",
  anos: [3],
  previa,
  pecas: COLOR_PREPARATION_PARTS,
  passosModo1,
  grupos: { 2: gruposModo2, 3: gruposModo3 },
  guias,
} as const satisfies MontagemDescritor;

export default discoDeNewton;
export { COLOR_PREPARATION_PARTS };
