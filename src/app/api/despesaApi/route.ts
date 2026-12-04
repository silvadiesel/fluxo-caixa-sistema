import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/connection";
import { despesa } from "@/db/schema/despesa";
import { listarLancamentos } from "@/lib/api/listaLancamentos";
import { requireUser } from "@/lib/auth/guard";
import { ok, readJson, readQuery } from "@/lib/https";
import { createDespesaSchema, listDespesasQuerySchema } from "@/lib/validator/despesaValidator";

export async function GET(req: NextRequest) {
  const { userId, error: authError } = await requireUser();
  if (authError) return authError;

  const { data: q, error } = readQuery(req, listDespesasQuerySchema);
  if (error || !q) return error!;

  return NextResponse.json(await listarLancamentos(despesa, userId, q));
}

export async function POST(req: NextRequest) {
  const { userId, error: authError } = await requireUser();
  if (authError) return authError;

  const { data, error } = await readJson(req, createDespesaSchema);
  if (error || !data) return error!;

  const [row] = await db
    .insert(despesa)
    .values({
      ...data,
      usuarioId: userId,
      valor: Number(data.valor),
      observacoes: data.observacoes ?? null,
    })
    .returning();

  return ok(row, { status: 201 });
}
