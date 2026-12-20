import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db/connection";
import { investimento, investimentoValor } from "@/db/schema/investimento";
import { requireUser } from "@/lib/auth/guard";
import { investimentoDoUsuario } from "@/lib/api/investimentos";
import { badRequest, notFound, ok, parseId, readJson } from "@/lib/https";
import { updateInvestimentoSchema } from "@/lib/validator/investimentoValidator";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const id = parseId((await params).id);
    if (!id) return badRequest("ID inválido");

    const { data, error } = await readJson(req, updateInvestimentoSchema);
    if (error || !data) return error!;

    try {
        if (!(await investimentoDoUsuario(id, userId))) return notFound();
        const [row] = await db.update(investimento).set(data).where(eq(investimento.id, id)).returning();
        return ok(row);
    } catch (err) {
        console.error("Erro ao atualizar investimento:", err);
        return badRequest("Erro ao atualizar investimento");
    }
}

/** Apaga o investimento e todos os valores anotados dele. */
export async function DELETE(_: NextRequest, { params }: Params) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const id = parseId((await params).id);
    if (!id) return badRequest("ID inválido");

    try {
        if (!(await investimentoDoUsuario(id, userId))) return notFound();
        // Os valores saem explicitamente: o SQLite só aplica o cascade com foreign_keys ligado.
        await db.batch([
            db.delete(investimentoValor).where(eq(investimentoValor.investimentoId, id)),
            db.delete(investimento).where(eq(investimento.id, id)),
        ]);
        return ok({ id });
    } catch (err) {
        console.error("Erro ao excluir investimento:", err);
        return badRequest("Erro ao excluir investimento");
    }
}
