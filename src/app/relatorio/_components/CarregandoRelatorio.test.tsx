import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CarregandoRelatorio } from "./CarregandoRelatorio";

// O matchMedia falso do setup responde a toda query com a largura da tela; aqui só a de movimento reduzido importa.
function preferirMovimentoReduzido(reduzido: boolean) {
    const original = window.matchMedia;
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
        ...original(query),
        matches: query === "(prefers-reduced-motion: reduce)" ? reduzido : false,
    }));
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

describe("CarregandoRelatorio", () => {
    it("should rotate the phrases every two seconds and start over after the last one", () => {
        preferirMovimentoReduzido(false);
        render(<CarregandoRelatorio animacao="barras" />);

        expect(screen.getByRole("heading", { name: "Fazendo as contas…" })).toBeVisible();
        expect(screen.getByText("Somando o que entrou e o que saiu")).toBeVisible();

        act(() => vi.advanceTimersByTime(1999));
        expect(screen.getByText("Somando o que entrou e o que saiu")).toBeVisible();

        act(() => vi.advanceTimersByTime(1));
        expect(screen.getByText("Conferindo os centavos")).toBeVisible();
        expect(screen.queryByText("Somando o que entrou e o que saiu")).not.toBeInTheDocument();

        act(() => vi.advanceTimersByTime(2000));
        expect(screen.getByText("Quase lá, montando o DRE")).toBeVisible();

        act(() => vi.advanceTimersByTime(2000));
        expect(screen.getByText("Somando o que entrou e o que saiu")).toBeVisible();
    });

    it("should keep the first phrase when the person prefers reduced motion", () => {
        preferirMovimentoReduzido(true);
        render(<CarregandoRelatorio animacao="bolinhas" />);

        act(() => vi.advanceTimersByTime(10000));

        expect(screen.getByRole("heading", { name: "Fazendo as contas…" })).toBeVisible();
        expect(screen.getByText("Somando o que entrou e o que saiu")).toBeVisible();
        expect(screen.queryByText("Conferindo os centavos")).not.toBeInTheDocument();
    });
});
