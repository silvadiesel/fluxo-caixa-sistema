import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/connection";
import { receita } from "@/db/schema/receita";
import { and, asc, count, desc, eq, gte, inArray, lt, lte, ne, sql, sum, type SQL } from "drizzle-orm";
import {
  createReceitaSchema,
  listReceitasQuerySchema,
} from "@/lib/validator/receitaValidator";
import { readJson, readQuery, ok } from "@/lib/https";
import { requireUser } from "@/lib/auth/guard";
import { renderReceitas } from "@/lib/adapters/receita.adapter";
import type { ListaReceitasResposta } from "@/lib/types/receitaLista.types";
import { filtroTexto } from "@/lib/utils/busca";
import { centavos } from "@/lib/utils/resumoUtils";

export async function GET(req: NextRequest) {
  const { userId, error: authError } = await requireUser();
  if (authError) return authError;

  const { data: q, error } = readQuery(req, listReceitasQuerySchema);
  if (error || !q) return error!;

  // O usuarioId vem sempre da sessão; o que o cliente enviar é ignorado.
  const where: SQL[] = [eq(receita.usuarioId, userId)];
  if (q.categoria) where.push(eq(receita.categoria, q.categoria));
  if (q.status) where.push(eq(receita.status, q.status));
  if (q.texto) where.push(filtroTexto(q.texto, receita.descricao, receita.observacoes));
  if (q.atrasadas === "1" && q.hoje) {
    where.push(eq(receita.status, "pendente"), lt(receita.data, q.hoje));
  } else {
    if (q.dataInicial) where.push(gte(receita.data, q.dataInicial));
    if (q.dataFinal) where.push(lte(receita.data, q.dataFinal));
  }

  const ordem = q.ordem === "antigas"
    ? [asc(receita.data), asc(receita.id)]
    : [desc(receita.data), desc(receita.id)];
  if (q.ordem === "hoje" && q.hoje) {
    ordem.unshift(
      sql`case when ${receita.data} = ${q.hoje} then 0 when ${receita.data} > ${q.hoje} then 1 else 2 end`,
      asc(sql`case when ${receita.data} > ${q.hoje} then ${receita.data} end`),
    );
  }

  const predicate = and(...where);
  const offset = (q.page - 1) * q.pageSize;

  const [rows, totalRow] = await Promise.all([
    db
      .select()
      .from(receita)
      .where(predicate)
      .orderBy(...ordem)
      .limit(q.pageSize)
      .offset(offset),
    db.select({ count: count() }).from(receita).where(predicate),
  ]);

  const datas = [...new Set(rows.map((row) => row.data))];
  const subtotais = datas.length === 0 ? [] : await db
    .select({ data: receita.data, valor: sum(receita.valor), quantidade: count() })
    .from(receita)
    .where(and(predicate, inArray(receita.data, datas), q.status ? undefined : ne(receita.status, "cancelado")))
    .groupBy(receita.data);

  const dias: ListaReceitasResposta["dias"] = Object.fromEntries(
    datas.map((data) => [data, { valor: 0, quantidade: 0 }]),
  );
  for (const { data, valor, quantidade } of subtotais) {
    dias[data] = { valor: centavos(Number(valor ?? 0)), quantidade };
  }

  const total = Number(totalRow[0]?.count ?? 0);
  const resposta: ListaReceitasResposta = {
    data: renderReceitas(rows),
    meta: { page: q.page, pageSize: q.pageSize, total },
    dias,
  };
  return NextResponse.json(resposta);
}

export async function POST(req: NextRequest) {
  const { userId, error: authError } = await requireUser();
  if (authError) return authError;

  const { data, error } = await readJson(req, createReceitaSchema);
  if (error || !data) return error!;

  const [row] = await db
    .insert(receita)
    .values({
      ...data,
      usuarioId: userId,
      valor: Number(data.valor),
      observacoes: data.observacoes ?? null,
    })
    .returning();

  return ok(row, { status: 201 });
}
