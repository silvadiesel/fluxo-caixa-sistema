import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/connection";
import { receita } from "@/db/schema/receita";
import { listarLancamentos } from "@/lib/api/listaLancamentos";
import { requireUser } from "@/lib/auth/guard";
import { ok, readJson, readQuery } from "@/lib/https";
import { createReceitaSchema, listReceitasQuerySchema } from "@/lib/validator/receitaValidator";

export async function GET(req: NextRequest) {
  const { userId, error: authError } = await requireUser();
  if (authError) return authError;

  const { data: q, error } = readQuery(req, listReceitasQuerySchema);
  if (error || !q) return error!;

  return NextResponse.json(await listarLancamentos(receita, userId, q));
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
