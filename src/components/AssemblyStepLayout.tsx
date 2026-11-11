import type { Mode } from "../domain/models";
import type { Step } from "../presentation/types";
import { AssemblyStage } from "./AssemblyStage";
import { PartsPanel } from "./PartsPanel";
import { ZoomableAssembly } from "./ZoomableAssembly";

type AssemblyStepLayoutProps = {
  step: Step;
  currentAssemblyStep: number;
  mode: Mode;
  projectIcon: string;
  captionsVisible: boolean;
  active?: boolean;
};

// Organiza a apresentação sem mudar o conteúdo ou a navegação dos passos.
export function AssemblyStepLayout({
  step, currentAssemblyStep, mode, projectIcon, captionsVisible, active = true,
}: AssemblyStepLayoutProps) {
  const showParts = !step.isPreview && !step.isPreparation
    && Boolean(step.requiredParts?.length || step.partsImage || step.sizeImage || step.parts.length);
  const context = step.assemblyContext?.modes.includes(mode) ? step.assemblyContext : undefined;
  const stage = <ZoomableAssembly key={`${mode}:${currentAssemblyStep}:${step.title}`} active={active}
    showGestureHint={(currentAssemblyStep === 1 || Boolean(step.pinchHintModes?.includes(mode)))
      && !step.isPreview && !step.isPreparation}
    captionsVisible={captionsVisible}>
    <AssemblyStage
      step={step} currentAssemblyStep={currentAssemblyStep} mode={mode} projectIcon={projectIcon}
      active={active} captionsVisible={captionsVisible}
    />
  </ZoomableAssembly>;

  return (
    <div id="assembly-step-layout" className={`assembly-step-layout ${showParts ? "has-parts" : ""}`}>
      {showParts ? <>
        <PartsPanel step={step} captionsVisible={captionsVisible} />
        <section className="assembly-result" aria-label="ENCAIXE ESPERADO NESTE PASSO">
          <h3 className="assembly-panel-title" hidden={!captionsVisible}>ENCAIXE</h3>
          {stage}
        </section>
      </> : stage}
      {context && <figure className="assembly-context-preview">
        <img src={context.image} alt={context.imageAlt} draggable={false} />
        <figcaption hidden={!captionsVisible}>DEIXE AO LADO</figcaption>
      </figure>}
    </div>
  );
}
