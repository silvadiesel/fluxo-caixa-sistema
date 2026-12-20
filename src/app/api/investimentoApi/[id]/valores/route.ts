import { NextRequest } from "next/server";
import { db } from "@/db/connection";
import { investimentoValor } from "@/db/schema/investimento";
import { requireUser } from "@/lib/auth/guard";
import { investimentoDoUsuario } from "@/lib/api/investimentos";
import { badRequest, notFound, ok, parseId, readJson } from "@/lib/https";
import { createValorSchema } from "@/lib/validator/investimentoValidator";

/** "Atualizar valor": anota o valor de hoje (ou da data escolhida). */
export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const id = parseId((await params).id);
    if (!id) return badRequest("ID inválido");

    const { data, error } = await readJson(req, createValorSchema);
    if (error || !data) return error!;

    try {
        if (!(await investimentoDoUsuario(id, userId))) return notFound();
        const [row] = await db.insert(investimentoValor).values({ investimentoId: id, ...data }).returning();
        return ok(row, { status: 201 });
    } catch (err) {
        console.error("Erro ao anotar valor:", err);
        return badRequest("Erro ao anotar valor");
    }
}
