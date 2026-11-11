import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GuideSettings } from "./GuideSettings";

function renderSettings(expanded: boolean, gesturesEnabled = false, captionsVisible = true, soundEnabled = true) {
  return renderToStaticMarkup(<GuideSettings active expanded={expanded} onExpandedChange={() => {}}
    gesturesEnabled={gesturesEnabled} captionsVisible={captionsVisible} soundEnabled={soundEnabled}
    captionsControls="guide-step-caption assembly-step-layout"
    onToggleNavigation={() => {}} onToggleCaptions={() => {}} onToggleSound={() => {}} />);
}

describe("configurações do guia", () => {
  it("recolhe as opções sem deixá-las disponíveis ao toque ou ao teclado", () => {
    const html = renderSettings(false);
    const button = html.match(/<button[^>]*class="settings-button"[^>]*>/)?.[0];
    const panel = html.match(/<div[^>]*class="guide-settings-panel"[^>]*>/)?.[0];
    expect(button).toContain('aria-expanded="false"');
    expect(button).toContain('aria-label="ABRIR CONFIGURAÇÕES"');
    expect(panel).toContain('aria-hidden="true" inert=""');
    expect(button?.match(/aria-controls="([^"]+)"/)?.[1]).toBe(panel?.match(/id="([^"]+)"/)?.[1]);
    expect(html).toContain('class="settings-icon"');
  });

  it("abre o mesmo conjunto de três controles, sem recriar a montagem", () => {
    const html = renderSettings(true);
    const panel = html.match(/<div[^>]*class="guide-settings-panel"[^>]*>/)?.[0];
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('aria-label="FECHAR CONFIGURAÇÕES"');
    expect(panel).toContain('role="group"');
    expect(panel).toContain('aria-hidden="false"');
    expect(panel).not.toContain('inert=""');
    expect(html.match(/<button /g)).toHaveLength(4);
    expect(html.indexOf('class="navigation-mode-button"')).toBeLessThan(html.indexOf('class="captions-button"'));
    expect(html.indexOf('class="captions-button"')).toBeLessThan(html.indexOf('class="sound-button"'));
  });

  it.each([false, true])("mantém os estados atuais ao abrir e recolher (aberto=%s)", (expanded) => {
    for (const gestures of [false, true]) {
      for (const captions of [false, true]) {
        for (const sound of [false, true]) {
          const html = renderSettings(expanded, gestures, captions, sound);
          expect(html).toContain(`class="navigation-mode-button" type="button" aria-pressed="${gestures}"`);
          expect(html).toContain(`class="captions-button" type="button" aria-pressed="${captions}"`);
          expect(html).toContain(`class="sound-button" type="button" aria-pressed="${sound}"`);
          expect(html).toContain(gestures ? "USAR SOMENTE BOTÕES" : "ATIVAR GESTOS");
          expect(html).toContain(captions ? "OCULTAR LEGENDAS" : "MOSTRAR LEGENDAS");
          expect(html).toContain(sound ? "Desativar sons" : "Ativar sons");
          expect(html).toContain('aria-controls="guide-step-caption assembly-step-layout"');
        }
      }
    }
  });
});
