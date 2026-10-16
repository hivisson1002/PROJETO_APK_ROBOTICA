export type ScreenName = "home" | "years" | "projects" | "modes" | "guide" | "complete";

export type ProjectId = "excavator" | "harvester" | "transport" | "color";

export type Mode = 1 | 2 | 3;

export interface ModeOption {
  mode: Mode;
  label: string;
  description: string;
  supportSymbols: number;
  stepCount: number;
}

export type Part = [label: string, color: string, round?: boolean];

export interface DiagramImage {
  src: string;
  width: number;
  height: number;
  crop?: readonly [x: number, y: number, width: number, height: number];
  holeCenters?: readonly (readonly [x: number, y: number])[];
  holeMarkers?: readonly { x: number; y: number; number: number }[];
}

export interface IllustratedPart {
  id: string;
  name: string;
  quantity: number;
  sizeLabel?: string;
  image: DiagramImage;
}

export interface PreparationPart extends IllustratedPart {
  family: string;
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

export interface Project {
  name: string;
  icon: string;
  previewPosition: string;
}

export interface ProjectCard {
  id: ProjectId;
  artClass: string;
  enabled: boolean;
}

export interface Step {
  title: string;
  text: string;
  parts: Part[];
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
  isPreview?: boolean;
  isPreparation?: boolean;
  preparationParts?: readonly PreparationPart[];
  isMicroStep?: boolean;
}

export interface ScreenVisibilityProps {
  active: boolean;
  hidden: boolean;
}
