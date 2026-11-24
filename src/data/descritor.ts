import type { DiagramImage, PreparationPart, Step } from "../presentation/types";
import type { AssemblyStepGroup } from "./groupAssemblySteps";

export type PassoMontagemDescritor = Pick<Step,
  "title" | "sourceFile" | "image" | "imageAlt" | "orientationDemo" | "isCheck"
  | "pinchHintModes" | "assemblyContext"
> & {
  text?: string;
  pecas?: readonly (readonly [id: string, quantidade: number])[];
};

export interface MontagemDescritor {
  id: string;
  nome: string;
  anos: readonly number[];
  previa: string;
  pecas: readonly PreparationPart[];
  passosModo1: readonly PassoMontagemDescritor[];
  grupos: Readonly<Record<2 | 3, readonly AssemblyStepGroup[]>>;
  // As guias usam o mesmo identificador de origem (sourceFile) dos passos.
  guias?: Readonly<Record<string, Omit<DiagramImage, "src">>>;
}
