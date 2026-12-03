import { NextRequest } from "next/server";
import { db } from "@/db/connection";
import { receita } from "@/db/schema/receita";
import { and, eq } from "drizzle-orm";
import { updateReceitaSchema } from "@/lib/validator/receitaValidator";
import { badRequest, notFound, ok, parseId, readJson } from "@/lib/https";
import { requireUser } from "@/lib/auth/guard";
import { renderReceita } from "@/lib/adapters/receita.adapter";

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const { id: idParam } = await params;
    const id = parseId(idParam);
    if (!id) return badRequest("Invalid id");

    const [row] = await db.select().from(receita)
        .where(and(eq(receita.id, id), eq(receita.usuarioId, userId)))
        .limit(1);
    if (!row) return notFound();
    return ok(renderReceita(row));
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const { id: idParam } = await params;
    const id = parseId(idParam);
    if (!id) return badRequest("Invalid id");

    const { data, error } = await readJson(req, updateReceitaSchema);
    if (error || !data) return error!;

    const { valor, ...campos } = data;
    const [row] = await db
        .update(receita)
        .set({
            ...campos,
            ...(valor !== undefined ? { valor: Number(valor) } : {}),
            usuarioId: userId,
        })
        .where(and(eq(receita.id, id), eq(receita.usuarioId, userId)))
        .returning();

    if (!row) return notFound();
    return ok(renderReceita(row));
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const { id: idParam } = await params;
    const id = parseId(idParam);
    if (!id) return badRequest("Invalid id");

    const [row] = await db.delete(receita)
        .where(and(eq(receita.id, id), eq(receita.usuarioId, userId)))
        .returning();
    if (!row) return notFound();
    return ok(renderReceita(row));
}
