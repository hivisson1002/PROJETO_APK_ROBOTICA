import type { KeyboardEvent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AssemblyExitScreen } from "./AssemblyExitScreen";

describe("confirmação de saída", () => {
  it("explica a retomada e prioriza continuar, sem decidir automaticamente", () => {
    const onContinue = vi.fn();
    const onExit = vi.fn();
    const html = renderToStaticMarkup(<AssemblyExitScreen active hidden={false}
      onContinue={onContinue} onExit={onExit} />);
    expect(html).toContain('role="dialog" aria-modal="true"');
    expect(html).toContain('aria-labelledby="assembly-exit-title"');
    expect(html).toContain('aria-describedby="assembly-exit-warning"');
    expect(html).toContain("SAIR DA MONTAGEM?");
    expect(html).toContain("SEU PROGRESSO SERÁ GUARDADO PARA CONTINUAR DEPOIS.");
    const buttons = html.match(/<button[^>]*>[\s\S]*?<\/button>/g)!;
    expect(buttons[0]).toContain('class="primary"');
    expect(buttons[0]).toContain(">CONTINUAR MONTAGEM</button>");
    expect(buttons[1]).toContain('class="secondary"');
    expect(buttons[1]).toContain(">SAIR</button>");
    expect(html.match(/<button /g)).toHaveLength(2);
    expect(html).not.toContain("disabled");
    expect(onContinue).not.toHaveBeenCalled();
    expect(onExit).not.toHaveBeenCalled();
  });

  it.each([[false, false], [false, true], [true, true]])("protege as ações com active=%s e hidden=%s", (active, hidden) => {
    const html = renderToStaticMarkup(<AssemblyExitScreen active={active} hidden={hidden}
      onContinue={() => {}} onExit={() => {}} />);
    expect(html.match(/type="button" disabled=""/g)).toHaveLength(2);
  });

  it("Escape cancela a saída e nunca confirma sair", () => {
    const onContinue = vi.fn();
    const onExit = vi.fn();
    const dialog = AssemblyExitScreen({ active: true, hidden: false, onContinue, onExit });
    const preventDefault = vi.fn();
    dialog.props.onKeyDown({ key: "Escape", preventDefault } as unknown as KeyboardEvent<HTMLElement>);
    expect(preventDefault).toHaveBeenCalledOnce();
    expect(onContinue).toHaveBeenCalledOnce();
    expect(onExit).not.toHaveBeenCalled();
  });

  it.each([false, true])("mantém Tab e Shift+Tab dentro das duas ações (voltar=%s)", (shiftKey) => {
    const first = { focus: vi.fn() };
    const last = { focus: vi.fn() };
    const preventDefault = vi.fn();
    const dialog = AssemblyExitScreen({ active: true, hidden: false, onContinue: vi.fn(), onExit: vi.fn() });
    dialog.props.onKeyDown({ key: "Tab", shiftKey, target: shiftKey ? first : last,
      currentTarget: { querySelectorAll: () => [first, last] }, preventDefault,
    } as unknown as KeyboardEvent<HTMLElement>);
    expect(preventDefault).toHaveBeenCalledOnce();
    expect((shiftKey ? last : first).focus).toHaveBeenCalledOnce();
    expect((shiftKey ? first : last).focus).not.toHaveBeenCalled();
  });
});
