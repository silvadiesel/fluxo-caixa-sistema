import { NextRequest } from "next/server";
import { and, count, eq } from "drizzle-orm";
import { db } from "@/db/connection";
import { investimentoValor } from "@/db/schema/investimento";
import { requireUser } from "@/lib/auth/guard";
import { investimentoDoUsuario } from "@/lib/api/investimentos";
import { badRequest, notFound, ok, parseId, readJson } from "@/lib/https";
import { updateValorSchema } from "@/lib/validator/investimentoValidator";

type Params = { params: Promise<{ id: string; valorId: string }> };

async function lerIds(params: Params["params"]) {
    const p = await params;
    return { id: parseId(p.id), valorId: parseId(p.valorId) };
}

const doInvestimento = (id: number, valorId: number) =>
    and(eq(investimentoValor.id, valorId), eq(investimentoValor.investimentoId, id));

/** Corrige um valor anotado errado. */
export async function PATCH(req: NextRequest, { params }: Params) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const { id, valorId } = await lerIds(params);
    if (!id || !valorId) return badRequest("ID inválido");

    const { data, error } = await readJson(req, updateValorSchema);
    if (error || !data) return error!;

    try {
        if (!(await investimentoDoUsuario(id, userId))) return notFound();
        const [row] = await db.update(investimentoValor).set(data).where(doInvestimento(id, valorId)).returning();
        return row ? ok(row) : notFound();
    } catch (err) {
        console.error("Erro ao corrigir valor:", err);
        return badRequest("Erro ao corrigir valor");
    }
}

export async function DELETE(_: NextRequest, { params }: Params) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const { id, valorId } = await lerIds(params);
    if (!id || !valorId) return badRequest("ID inválido");

    try {
        if (!(await investimentoDoUsuario(id, userId))) return notFound();
        const [{ total }] = await db.select({ total: count() }).from(investimentoValor).where(eq(investimentoValor.investimentoId, id));
        // Sem nenhum valor o investimento ficaria sem total; para tirar tudo, exclui-se o investimento.
        if (total <= 1) return badRequest("Este é o único valor anotado. Para tirar tudo, exclua o investimento.");
        const [row] = await db.delete(investimentoValor).where(doInvestimento(id, valorId)).returning();
        return row ? ok({ id: valorId }) : notFound();
    } catch (err) {
        console.error("Erro ao excluir valor:", err);
        return badRequest("Erro ao excluir valor");
    }
}
