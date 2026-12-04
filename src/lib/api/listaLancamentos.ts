import { and, asc, count, desc, eq, gte, inArray, lt, lte, ne, sql, sum, type SQL } from "drizzle-orm";
import { db } from "@/db/connection";
import type { despesa } from "@/db/schema/despesa";
import type { receita } from "@/db/schema/receita";
import { renderLancamentos } from "@/lib/adapters/lancamento.adapter";
import type { ListaLancamentosResposta } from "@/lib/types/lancamentoLista.types";
import { filtroTexto } from "@/lib/utils/busca";
import { centavos } from "@/lib/utils/resumoUtils";
import type { ListaQuery } from "@/lib/validator/lancamentoListaValidator";

export async function listarLancamentos(
  tabela: typeof receita | typeof despesa,
  userId: number,
  q: ListaQuery,
): Promise<ListaLancamentosResposta> {
  // O usuarioId vem sempre da sessão; o que o cliente enviar é ignorado.
  const where: SQL[] = [eq(tabela.usuarioId, userId)];
  if (q.categoria) where.push(eq(tabela.categoria, q.categoria));
  if (q.status) where.push(eq(tabela.status, q.status));
  if (q.texto) where.push(filtroTexto(q.texto, tabela.descricao, tabela.observacoes));
  if (q.atrasadas === "1" && q.hoje) {
    where.push(eq(tabela.status, "pendente"), lt(tabela.data, q.hoje));
  } else {
    if (q.dataInicial) where.push(gte(tabela.data, q.dataInicial));
    if (q.dataFinal) where.push(lte(tabela.data, q.dataFinal));
  }

  const ordem = q.ordem === "antigas"
    ? [asc(tabela.data), asc(tabela.id)]
    : [desc(tabela.data), desc(tabela.id)];
  if (q.ordem === "hoje" && q.hoje) {
    ordem.unshift(
      sql`case when ${tabela.data} = ${q.hoje} then 0 when ${tabela.data} > ${q.hoje} then 1 else 2 end`,
      asc(sql`case when ${tabela.data} > ${q.hoje} then ${tabela.data} end`),
    );
  }

  const predicate = and(...where);
  const offset = (q.page - 1) * q.pageSize;

  const [rows, totalRow] = await Promise.all([
    db
      .select()
      .from(tabela)
      .where(predicate)
      .orderBy(...ordem)
      .limit(q.pageSize)
      .offset(offset),
    db.select({ count: count() }).from(tabela).where(predicate),
  ]);

  const datas = [...new Set(rows.map((row) => row.data))];
  const subtotais = datas.length === 0 ? [] : await db
    .select({ data: tabela.data, valor: sum(tabela.valor), quantidade: count() })
    .from(tabela)
    .where(and(predicate, inArray(tabela.data, datas), q.status ? undefined : ne(tabela.status, "cancelado")))
    .groupBy(tabela.data);

  const dias: ListaLancamentosResposta["dias"] = Object.fromEntries(
    datas.map((data) => [data, { valor: 0, quantidade: 0 }]),
  );
  for (const { data, valor, quantidade } of subtotais) {
    dias[data] = { valor: centavos(Number(valor ?? 0)), quantidade };
  }

  const total = Number(totalRow[0]?.count ?? 0);
  return {
    data: renderLancamentos(rows),
    meta: { page: q.page, pageSize: q.pageSize, total },
    dias,
  };
}
