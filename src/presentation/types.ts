import type {
  Mode, Part as DomainPart, PreparationPart as DomainPreparationPart,
  Project as DomainProject, ProjectId, Step as DomainStep,
} from "../domain/models";

// Dados de apresentação: acrescentam imagens e controles aos modelos do domínio.
export type ScreenName = "home" | "years" | "projects" | "modes" | "assembly-start" | "assembly-exit" | "guide" | "complete";

export interface ModeOption {
  mode: Mode;
  label: string;
  description: string;
  supportSymbols: number;
  stepCount: number;
}

export type PartSwatch = [label: string, color: string, round?: boolean];

export interface DiagramImage {
  src: string;
  width: number;
  height: number;
  crop?: readonly [x: number, y: number, width: number, height: number];
  holeCenters?: readonly (readonly [x: number, y: number])[];
  holeMarkers?: readonly { x: number; y: number; number: number }[];
  holeNumberSize?: number;
}

export type AxleLength = 4 | 8;

export interface AxleSizeReference {
  length: AxleLength;
  name: string;
  image: DiagramImage;
  // Enquadramento após girar a imagem original, sem editar o arquivo.
  viewBox: readonly [x: number, y: number, width: number, height: number];
  rotation: number;
}

export interface IllustratedPart extends DomainPart {
  sizeLabel?: string;
  image: DiagramImage;
  // Ajuste visual da peça dentro do espaço disponível; não representa escala real.
  imageScale?: number;
  axleSizeComparison?: {
    length: AxleLength;
    references: readonly AxleSizeReference[];
  };
}

export interface PreparationPart extends DomainPreparationPart, IllustratedPart {
  // Ajuste exclusivo da separação de peças, sem alterar as imagens dos passos.
  preparationImageScale?: number;
}

export interface OrientationDemonstration {
  before: string;
  after: string;
  rotation: "spin" | "flip";
  beforeCaption: string;
  afterCaption: string;
  beforeAlt: string;
  afterAlt: string;
}

export interface PreparationChecklistModel {
  group: readonly PreparationPart[];
  groupIndex: number;
  groupCount: number;
  checkedUnitIds: ReadonlySet<string>;
  onToggleUnit: (unitId: string) => void;
}

export interface Project extends DomainProject {
  icon: string;
  previewPosition: string;
  previewImage?: string;
}

export interface ProjectCard {
  id: ProjectId;
  artClass: string;
  enabled: boolean;
}

export interface Step extends DomainStep {
  parts: PartSwatch[];
  stage?: number;
  hint?: boolean;
  partsImage?: string;
  sizeImage?: string;
  image?: string;
  imageAlt?: string;
  imageGuide?: Omit<DiagramImage, "src">;
  requiredParts?: readonly IllustratedPart[];
  sourceFile?: string;
  orientationDemo?: OrientationDemonstration;
  // Giro antes do encaixe, sem substituir a imagem final nem criar outro passo.
  orientationTransition?: OrientationDemonstration;
  orientationChanged?: boolean;
  preparationParts?: readonly PreparationPart[];
  isMicroStep?: boolean;
  // Modos que repetem a dica de pinça neste passo, além da dica inicial.
  pinchHintModes?: readonly Mode[];
  // Referência da montagem que fica separada enquanto se prepara um subconjunto.
  assemblyContext?: { image: string; imageAlt: string; modes: readonly Mode[] };
}

export interface ScreenVisibilityProps {
  active: boolean;
  hidden: boolean;
}
