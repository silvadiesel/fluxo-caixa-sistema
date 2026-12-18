import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { montarDre } from "../relatorioUtils";
import { payloadExemplo } from "../telaDeTeste";
import { DreTabela } from "./DreTabela";

afterEach(() => vi.restoreAllMocks());

describe("DreTabela", () => {
    it("should show each category of the part as its own line", () => {
        const erro = vi.spyOn(console, "error").mockImplementation(() => {});
        const dre = {
            ...payloadExemplo.dre,
            despesasOperacionais: { linhas: [{ categoria: "Despesas Pessoais", total: 811.25 }], total: 811.25 },
        };

        render(<DreTabela itens={montarDre(dre)} abertosIniciais={{ custo: false, operacionais: true, financeiras: false }} />);

        expect(screen.getAllByText("(-) Despesas Pessoais")).toHaveLength(1);
        expect(screen.getByText("R$ 811,25")).toBeVisible();
        expect(erro).not.toHaveBeenCalled();
    });
});
