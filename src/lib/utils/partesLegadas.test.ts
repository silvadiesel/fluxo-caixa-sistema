import { describe, expect, it } from "vitest";
import { parteMigrada, partesLegadas } from "./partesLegadas";

describe("legacy DRE rules", () => {
    it.each([
        [{ nome: "Simples Nacional", dreGrupo: "IMPOSTO_SOBRE_RECEITA", dreSubgrupo: "SIMPLES" }, ["IMPOSTO_SOBRE_RECEITA"]],
        [{ nome: "Impostos", dreGrupo: "OUTROS", dreSubgrupo: "OUTROS" }, ["IMPOSTO_SOBRE_RECEITA"]],
        [{ nome: "Óleo e Lubrificantes", dreGrupo: "OUTROS", dreSubgrupo: "FORNECEDORES" }, ["CUSTO_PRODUTO_SERVICO"]],
        [{ nome: "frete", dreGrupo: null, dreSubgrupo: null }, ["CUSTO_PRODUTO_SERVICO"]],
        [{ nome: "Despesa Água/luz", dreGrupo: null, dreSubgrupo: null }, ["DESPESA_OPERACIONAL"]],
        [{ nome: "Tarifas Bancárias", dreGrupo: null, dreSubgrupo: null }, ["DESPESA_FINANCEIRA"]],
        [{ nome: "Móveis", dreGrupo: "CUSTO_PRODUTO_SERVICO", dreSubgrupo: "OUTROS" }, []],
        [{ nome: "Fornecedores", dreGrupo: null, dreSubgrupo: "JUROS_TAXAS" }, ["CUSTO_PRODUTO_SERVICO", "DESPESA_FINANCEIRA"]],
    ])("should classify %o like the old DRE did", (categoria, partes) => {
        expect(partesLegadas(categoria)).toEqual(partes);
    });

    it("should migrate a category the old rules missed to operating expenses", () => {
        expect(parteMigrada({ nome: "Móveis", dreGrupo: "CUSTO_PRODUTO_SERVICO", dreSubgrupo: "OUTROS" })).toBe("DESPESA_OPERACIONAL");
    });
});
