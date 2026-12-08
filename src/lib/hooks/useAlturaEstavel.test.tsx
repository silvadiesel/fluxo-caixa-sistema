import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useAlturaEstavel } from "./useAlturaEstavel";

function TestBlock({ aguardando, chave }: { aguardando: boolean; chave?: string }) {
    const ref = useAlturaEstavel<HTMLDivElement>(aguardando, chave);
    return <div ref={ref} data-testid="bloco" />;
}

beforeEach(() => sessionStorage.clear());
afterEach(() => vi.restoreAllMocks());

it("should keep the last loaded height while waiting and release it when the data arrives", () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(186);
    const { rerender } = render(<TestBlock aguardando={false} />);

    rerender(<TestBlock aguardando />);
    expect(screen.getByTestId("bloco").style.minHeight).toBe("186px");

    rerender(<TestBlock aguardando={false} />);
    expect(screen.getByTestId("bloco").style.minHeight).toBe("");
});

it("should start a reloaded screen at the height it had with data in this tab", () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(1410);
    const primeira = render(<TestBlock aguardando={false} chave="receita:lista" />);
    primeira.unmount();

    render(<TestBlock aguardando chave="receita:lista" />);

    expect(screen.getByTestId("bloco").style.minHeight).toBe("1410px");
});

it("should not reuse a height saved for another window width", () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(1410);
    render(<TestBlock aguardando={false} chave="receita:lista" />).unmount();

    vi.spyOn(window, "innerWidth", "get").mockReturnValue(window.innerWidth + 300);
    render(<TestBlock aguardando chave="receita:lista" />);

    expect(screen.getByTestId("bloco").style.minHeight).toBe("0px");
});
