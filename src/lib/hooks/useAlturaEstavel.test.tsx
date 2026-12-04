import { render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useAlturaEstavel } from "./useAlturaEstavel";

function TestBlock({ aguardando }: { aguardando: boolean }) {
    const ref = useAlturaEstavel<HTMLDivElement>(aguardando);
    return <div ref={ref} data-testid="bloco" />;
}

afterEach(() => vi.restoreAllMocks());

it("should keep the last loaded height while waiting and release it when the data arrives", () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(186);
    const { rerender } = render(<TestBlock aguardando={false} />);

    rerender(<TestBlock aguardando />);
    expect(screen.getByTestId("bloco").style.minHeight).toBe("186px");

    rerender(<TestBlock aguardando={false} />);
    expect(screen.getByTestId("bloco").style.minHeight).toBe("");
});
