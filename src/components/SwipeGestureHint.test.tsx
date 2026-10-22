import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SwipeGestureHint } from "./SwipeGestureHint";

describe("dica breve ao ativar gestos", () => {
  it("usa uma única mão animada, sem alterar a montagem ou reproduzir som", () => {
    const html = renderToStaticMarkup(<SwipeGestureHint captionsVisible onDismiss={() => {}} />);
    expect(html).toContain('class="swipe-gesture-hint" aria-hidden="true"');
    expect(html).toContain('class="swipe-finger"');
    expect(html.match(/<svg /g)).toHaveLength(1);
    expect(html).toContain("DESLIZE PARA OS LADOS");
    expect(html).not.toContain("<button");
    expect(html).not.toContain("<audio");
  });

  it("respeita o controle de legendas sem remover a demonstração visual", () => {
    const html = renderToStaticMarkup(<SwipeGestureHint captionsVisible={false} onDismiss={() => {}} />);
    expect(html).toContain('class="swipe-finger"');
    expect(html).not.toContain("DESLIZE PARA OS LADOS");
  });
});
