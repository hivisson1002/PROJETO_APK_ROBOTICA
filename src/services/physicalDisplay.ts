import { Capacitor, registerPlugin } from "@capacitor/core";
import { getPhysicalDisplayScale } from "../presentation/axleSizeComparison";

const physicalDisplay = registerPlugin<{
  getMetrics(): Promise<{ horizontalDpi: number }>;
}>("PhysicalDisplay");

// Consulta somente o Android. A variável afeta apenas os eixos em escala física.
export async function initializePhysicalDisplayScale(): Promise<void> {
  if (Capacitor.getPlatform() !== "android") return;
  try {
    const { horizontalDpi } = await physicalDisplay.getMetrics();
    const scale = getPhysicalDisplayScale(horizontalDpi, window.devicePixelRatio);
    document.documentElement.style.setProperty("--physical-display-scale", String(scale));
  } catch {
    // A prévia web e APKs anteriores ao plugin mantêm a escala CSS de referência.
  }
}
