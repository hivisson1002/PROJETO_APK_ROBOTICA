import type {
  Mode, Part as DomainPart, PreparationPart as DomainPreparationPart,
  Project as DomainProject, ProjectId, Step as DomainStep,
} from "../domain/models";

// Dados de apresentação: acrescentam imagens e controles aos modelos do domínio.
export type ScreenName = "home" | "years" | "projects" | "modes" | "guide" | "complete";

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
}

export interface IllustratedPart extends DomainPart {
  sizeLabel?: string;
  image: DiagramImage;
}

export interface PreparationPart extends DomainPreparationPart, IllustratedPart {}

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
}

export interface ScreenVisibilityProps {
  active: boolean;
  hidden: boolean;
}
