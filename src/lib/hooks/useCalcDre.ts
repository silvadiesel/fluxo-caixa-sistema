import { db } from "@/db/connection";
import { receita } from "@/db/schema/receita";
import { despesa } from "@/db/schema/despesa";
import { categorias } from "@/db/schema/categorias";
import { and, eq, gte, lte } from "drizzle-orm";
import { parteDaDespesa, type DreGrupo, type ParteDespesa } from "@/lib/types/dre.types";
import type { DREDetalhado, ParteDre } from "@/lib/types/relatorio.types";

export function montarDreDasDespesas(
  receitaBruta: number,
  despesas: {
    categoria: string | null;
    valor: number | null;
    dreGrupo: DreGrupo | null;
  }[]
): DREDetalhado {
  const porCategoria: Record<ParteDespesa, Map<string, number>> = {
    IMPOSTO_SOBRE_RECEITA: new Map(),
    CUSTO_PRODUTO_SERVICO: new Map(),
    DESPESA_OPERACIONAL: new Map(),
    DESPESA_FINANCEIRA: new Map(),
  };
  for (const d of despesas) {
    const mapa = porCategoria[parteDaDespesa(d.dreGrupo)];
    const nome = d.categoria ?? "Sem categoria";
    mapa.set(nome, (mapa.get(nome) ?? 0) + (d.valor ?? 0));
  }

  const parte = (p: ParteDespesa): ParteDre => {
    const linhas = [...porCategoria[p]]
      .map(([categoria, total]) => ({ categoria, total }))
      .sort((a, b) => a.categoria.localeCompare(b.categoria, "pt-BR"));
    return { linhas, total: linhas.reduce((acc, l) => acc + l.total, 0) };
  };

  const deducoes = parte("IMPOSTO_SOBRE_RECEITA");
  const custoServicos = parte("CUSTO_PRODUTO_SERVICO");
  const despesasOperacionais = parte("DESPESA_OPERACIONAL");
  const despesasFinanceiras = parte("DESPESA_FINANCEIRA");

  const receitaLiquida = receitaBruta - deducoes.total;
  const lucroBruto = receitaLiquida - custoServicos.total;
  const resultadoOperacional = lucroBruto - despesasOperacionais.total;

  return {
    receitaBruta,
    deducoes,
    receitaLiquida,
    custoServicos,
    lucroBruto,
    despesasOperacionais,
    resultadoOperacional,
    despesasFinanceiras,
    lucro: resultadoOperacional - despesasFinanceiras.total,
  };
}

interface CalcularDreParams {
  usuarioId: number;
  dataInicial: string; // "YYYY-MM-DD"
  dataFinal: string; // "YYYY-MM-DD"
}

export async function calcularDre({
  usuarioId,
  dataInicial,
  dataFinal,
}: CalcularDreParams): Promise<DREDetalhado> {
  const receitas = await db
    .select({
      valor: receita.valor,
      dreGrupo: categorias.dreGrupo,
    })
    .from(receita)
    .leftJoin(
      categorias,
      and(
        eq(categorias.usuarioId, receita.usuarioId),
        eq(categorias.natureza, "receita"),
        eq(categorias.nome, receita.categoria)
      )
    )
    .where(
      and(
        eq(receita.usuarioId, usuarioId),
        eq(receita.status, "pago"), // Apenas receitas recebidas
        gte(receita.data, dataInicial),
        lte(receita.data, dataFinal)
      )
    );

  const despesas = await db
    .select({
      valor: despesa.valor,
      categoria: despesa.categoria,
      dreGrupo: categorias.dreGrupo,
    })
    .from(despesa)
    .leftJoin(
      categorias,
      and(
        eq(categorias.usuarioId, despesa.usuarioId),
        eq(categorias.natureza, "despesa"),
        eq(categorias.nome, despesa.categoria)
      )
    )
    .where(
      and(
        eq(despesa.usuarioId, usuarioId),
        eq(despesa.status, "pago"), // Apenas despesas pagas
        gte(despesa.data, dataInicial),
        lte(despesa.data, dataFinal)
      )
    );

  const receitaBruta = receitas.reduce((acc, r) => acc + (r.valor ?? 0), 0);

  return montarDreDasDespesas(receitaBruta, despesas);
}
