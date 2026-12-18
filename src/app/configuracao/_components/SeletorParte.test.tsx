import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ParteDespesa } from "@/lib/types/dre.types";
import { SeletorParte } from "./SeletorParte";

function Estado({ inicial, variante, onChange }: {
    inicial: ParteDespesa; variante: "lista" | "cartoes"; onChange?(parte: ParteDespesa): void;
}) {
    const [valor, setValor] = useState(inicial);
    return <SeletorParte valor={valor} variante={variante} onChange={(p) => { setValor(p); onChange?.(p); }} />;
}

const radios = () => screen.getAllByRole("radio");

describe("SeletorParte", () => {
    it("should render the four parts with the current one checked (cards)", () => {
        render(<Estado inicial="CUSTO_PRODUTO_SERVICO" variante="cartoes" />);

        expect(radios()).toHaveLength(4);
        expect(screen.getByRole("radio", { name: /Antes do Lucro Bruto/ })).toBeChecked();
        expect(screen.getByText("junto com o custo dos serviços")).toBeInTheDocument();
        expect(radios().filter((r) => r.getAttribute("aria-checked") === "true")).toHaveLength(1);
    });

    it("should render only the titles in the list variant", () => {
        render(<Estado inicial="DESPESA_FINANCEIRA" variante="lista" />);

        expect(radios()).toHaveLength(4);
        expect(screen.getByRole("radio", { name: "Antes do Lucro" })).toBeChecked();
        expect(screen.queryByText("junto com o custo dos serviços")).not.toBeInTheDocument();
    });

    it("should call onChange with the clicked part", async () => {
        const onChange = vi.fn();
        render(<Estado inicial="DESPESA_OPERACIONAL" variante="lista" onChange={onChange} />);

        await userEvent.click(screen.getByRole("radio", { name: "Antes da Receita Líquida" }));

        expect(onChange).toHaveBeenCalledWith("IMPOSTO_SOBRE_RECEITA");
        expect(screen.getByRole("radio", { name: "Antes da Receita Líquida" })).toBeChecked();
    });

    it("should keep only the checked radio in the Tab order", () => {
        render(<Estado inicial="DESPESA_OPERACIONAL" variante="cartoes" />);

        expect(radios().map((r) => r.tabIndex)).toEqual([-1, -1, 0, -1]);
    });

    it("should select and focus the next part with ArrowDown and ArrowRight, wrapping to the first", async () => {
        render(<Estado inicial="DESPESA_OPERACIONAL" variante="cartoes" />);
        radios()[2].focus();

        await userEvent.keyboard("{ArrowDown}");
        expect(radios()[3]).toBeChecked();
        expect(radios()[3]).toHaveFocus();

        await userEvent.keyboard("{ArrowRight}");
        expect(radios()[0]).toBeChecked();
        expect(radios()[0]).toHaveFocus();
    });

    it("should select and focus the previous part with ArrowUp and ArrowLeft, wrapping to the last", async () => {
        render(<Estado inicial="CUSTO_PRODUTO_SERVICO" variante="lista" />);
        radios()[1].focus();

        await userEvent.keyboard("{ArrowUp}");
        expect(radios()[0]).toBeChecked();
        expect(radios()[0]).toHaveFocus();

        await userEvent.keyboard("{ArrowLeft}");
        expect(radios()[3]).toBeChecked();
        expect(radios()[3]).toHaveFocus();
    });
});
