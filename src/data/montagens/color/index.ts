import type { MontagemDescritor } from "../../descritor";
import { gruposModo2 } from "./gruposModo2";
import { gruposModo3 } from "./gruposModo3";
import { guias } from "./guias";
import { passosModo1, previa } from "./passos";
import { COLOR_PREPARATION_PARTS } from "./pecas";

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
export { COLOR_PREPARATION_PARTS } from "./pecas";
