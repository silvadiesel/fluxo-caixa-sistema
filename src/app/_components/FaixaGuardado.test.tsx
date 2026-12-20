import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Investimento } from "@/lib/types/investimento.types";
import { CartaoGuardado, FaixaGuardado } from "./FaixaGuardado";

const investimentos: Investimento[] = [
    { id: 1, nome: "Cofrinho Nubank", tipo: "cofrinho", valores: [{ id: 1, valor: 3240, data: "2026-12-16" }] },
    { id: 2, nome: "CDB Inter 120% CDI", tipo: "renda_fixa", valores: [{ id: 2, valor: 12500, data: "2026-12-10" }] },
];

describe("FaixaGuardado", () => {
    it("should show the total, the change since last month and each investment", () => {
        render(<FaixaGuardado total={15740} destaque={{ valor: 1705.4, desde: "novembro" }} investimentos={investimentos} onAbrir={vi.fn()} />);

        expect(screen.getByRole("heading", { name: "Guardado" })).toBeVisible();
        expect(screen.getByText("R$ 15.740,00")).toBeVisible();
        expect(screen.getByText("▲ R$ 1.705,40 desde novembro")).toBeVisible();
        expect(screen.getByText("Cofrinho Nubank")).toBeVisible();
        expect(screen.getByText("12.500,00")).toBeVisible();
    });

    it("should mark a drop with a down arrow", () => {
        render(<FaixaGuardado total={15740} destaque={{ valor: -300, desde: "novembro" }} investimentos={investimentos} onAbrir={vi.fn()} />);
        expect(screen.getByText("▼ R$ 300,00 desde novembro")).toBeVisible();
    });

    it("should open the panel from the button and from the strip itself", async () => {
        const onAbrir = vi.fn();
        render(<FaixaGuardado total={15740} destaque={null} investimentos={investimentos} onAbrir={onAbrir} />);

        await userEvent.click(screen.getByRole("button", { name: "Abrir" }));
        await userEvent.click(screen.getByText("R$ 15.740,00"));
        expect(onAbrir).toHaveBeenCalledTimes(2);
    });

    it("should invite to add the first investment when there is none", () => {
        render(<FaixaGuardado total={0} destaque={null} investimentos={[]} onAbrir={vi.fn()} />);
        expect(screen.getByText("Anote o primeiro investimento")).toBeVisible();
    });
});

describe("CartaoGuardado", () => {
    it("should show the total and open the panel", async () => {
        const onAbrir = vi.fn();
        render(<CartaoGuardado total={15740} destaque={{ valor: 1705.4, desde: "novembro" }} onAbrir={onAbrir} />);

        expect(screen.getByText("▲ R$ 1.705,40 desde novembro")).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: /Guardado/ }));
        expect(onAbrir).toHaveBeenCalled();
    });
});
