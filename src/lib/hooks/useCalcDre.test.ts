import { describe, expect, it, vi } from "vitest";
import { montarDreDasDespesas } from "./useCalcDre";

vi.mock("@/db/connection", () => ({ db: {} }));

describe("montarDreDasDespesas", () => {
  it("should sum each expense into the part saved on its category, one line per category", () => {
    const dre = montarDreDasDespesas(1000, [
      { categoria: "ICMS", valor: 50, dreGrupo: "IMPOSTO_SOBRE_RECEITA" },
      { categoria: "Fornecedores de Peças", valor: 200, dreGrupo: "CUSTO_PRODUTO_SERVICO" },
      { categoria: "Móveis", valor: 120, dreGrupo: "DESPESA_OPERACIONAL" },
      { categoria: "Móveis", valor: 30, dreGrupo: "DESPESA_OPERACIONAL" },
      { categoria: "Tarifas Bancárias", valor: 10, dreGrupo: "DESPESA_FINANCEIRA" },
    ]);
    expect(dre.deducoes).toEqual({ linhas: [{ categoria: "ICMS", total: 50 }], total: 50 });
    expect(dre.despesasOperacionais.linhas).toEqual([{ categoria: "Móveis", total: 150 }]);
    expect([dre.receitaLiquida, dre.lucroBruto, dre.resultadoOperacional, dre.lucro]).toEqual([950, 750, 600, 590]);
  });

  it("should put expenses without a known part into operating expenses", () => {
    const dre = montarDreDasDespesas(0, [
      { categoria: "Diversos", valor: 5, dreGrupo: "OUTROS" },
      { categoria: "Apagada", valor: 7, dreGrupo: null },
      { categoria: null, valor: 3, dreGrupo: null },
    ]);
    expect(dre.despesasOperacionais.linhas).toEqual([
      { categoria: "Apagada", total: 7 }, { categoria: "Diversos", total: 5 }, { categoria: "Sem categoria", total: 3 },
    ]);
  });
});
