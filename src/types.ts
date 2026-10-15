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
  isPreview?: boolean;
  isPreparation?: boolean;
  isMicroStep?: boolean;
}

export interface ScreenVisibilityProps {
  active: boolean;
  hidden: boolean;
}
