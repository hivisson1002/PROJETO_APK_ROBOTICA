// Modelos usados pelas regras, sem dependências de React, imagens ou estilos.
export type ProjectId = "excavator" | "harvester" | "transport" | "color";

export type Mode = 1 | 2 | 3;

export interface Project {
  name: string;
}

export interface Part {
  id: string;
  name: string;
  quantity: number;
}

export interface PreparationPart extends Part {
  family: string;
}

export interface Step {
  title: string;
  text: string;
  isPreview?: boolean;
  isPreparation?: boolean;
  // Etapa dedicada apenas a conferir ou observar uma montagem já realizada.
  isCheck?: boolean;
}
