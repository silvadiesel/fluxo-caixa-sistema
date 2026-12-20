import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db/connection";
import { investimento, investimentoValor } from "@/db/schema/investimento";
import { user } from "@/db/schema/user";
import type { InvestimentosResposta } from "@/lib/types/investimento.types";

/** O investimento só existe para a rota se for da pessoa da sessão. */
export async function investimentoDoUsuario(id: number, usuarioId: number) {
    const [row] = await db
        .select()
        .from(investimento)
        .where(and(eq(investimento.id, id), eq(investimento.usuarioId, usuarioId)))
        .limit(1);
    return row ?? null;
}

export async function listarInvestimentos(usuarioId: number): Promise<InvestimentosResposta> {
    const [pessoa] = await db.select({ ativo: user.investimentosAtivo }).from(user).where(eq(user.id, usuarioId)).limit(1);
    const invs = await db.select().from(investimento).where(eq(investimento.usuarioId, usuarioId)).orderBy(investimento.nome);
    const valores = invs.length
        ? await db
              .select()
              .from(investimentoValor)
              .where(inArray(investimentoValor.investimentoId, invs.map((i) => i.id)))
              .orderBy(desc(investimentoValor.data), desc(investimentoValor.id))
        : [];

    return {
        ativo: pessoa?.ativo ?? false,
        investimentos: invs.map(({ id, nome, tipo }) => ({
            id,
            nome,
            tipo,
            valores: valores
                .filter((v) => v.investimentoId === id)
                .map(({ id: valorId, valor, data }) => ({ id: valorId, valor, data })),
        })),
    };
}
