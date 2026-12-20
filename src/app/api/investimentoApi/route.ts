import { NextRequest } from "next/server";
import { db } from "@/db/connection";
import { investimento, investimentoValor } from "@/db/schema/investimento";
import { requireUser } from "@/lib/auth/guard";
import { listarInvestimentos } from "@/lib/api/investimentos";
import { badRequest, ok, readJson } from "@/lib/https";
import { createInvestimentoSchema } from "@/lib/validator/investimentoValidator";

export async function GET() {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    try {
        return ok(await listarInvestimentos(userId));
    } catch (err) {
        console.error("Erro ao listar investimentos:", err);
        return badRequest("Erro ao listar investimentos");
    }
}

/** Cria o investimento já com o primeiro valor anotado. */
export async function POST(req: NextRequest) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const { data, error } = await readJson(req, createInvestimentoSchema);
    if (error || !data) return error!;

    try {
        const criado = await db.transaction(async (tx) => {
            const [inv] = await tx.insert(investimento).values({ usuarioId: userId, nome: data.nome, tipo: data.tipo }).returning();
            await tx.insert(investimentoValor).values({ investimentoId: inv.id, valor: data.valor, data: data.data });
            return inv;
        });
        return ok(criado, { status: 201 });
    } catch (err) {
        console.error("Erro ao criar investimento:", err);
        return badRequest("Erro ao criar investimento");
    }
}
