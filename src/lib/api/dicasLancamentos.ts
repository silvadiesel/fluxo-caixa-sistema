import { and, eq, gte, lte, ne, sum } from "drizzle-orm";
import { db } from "@/db/connection";
import { despesa } from "@/db/schema/despesa";
import { receita } from "@/db/schema/receita";
import type { DicasResposta } from "@/lib/types/dicas.types";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { corteDoMesAnterior, montarDicas } from "@/lib/utils/dicas";
import { mesesAnteriores } from "@/lib/utils/resumoUtils";

/** As dicas do mês de `hoje`: lançamentos dos 3 meses anteriores e do atual, fora os cancelados. */
export async function buscarDicas(tipo: TipoLancamento, userId: number, hoje: string): Promise<DicasResposta> {
    const tabela = tipo === "receita" ? receita : despesa;
    const mes = hoje.slice(0, 7);
    const [primeiroMes, mesAnterior] = [mesesAnteriores(mes, 4)[0], mesesAnteriores(mes, 2)[0]];

    async function recebidasEntre(inicio: string, fim: string) {
        const [linha] = await db.select({ valor: sum(receita.valor) }).from(receita).where(and(
            eq(receita.usuarioId, userId), eq(receita.status, "pago"), gte(receita.data, inicio), lte(receita.data, fim),
        ));
        return Number(linha?.valor ?? 0);
    }

    const [linhas, recebidas] = await Promise.all([
        db.select({
            descricao: tabela.descricao, categoria: tabela.categoria, valor: tabela.valor, data: tabela.data, status: tabela.status,
        }).from(tabela).where(and(
            eq(tabela.usuarioId, userId), ne(tabela.status, "cancelado"),
            gte(tabela.data, `${primeiroMes}-01`), lte(tabela.data, `${mes}-31`),
        )),
        tipo === "despesa"
            ? Promise.all([recebidasEntre(`${mes}-01`, hoje), recebidasEntre(`${mesAnterior}-01`, corteDoMesAnterior(hoje))])
                .then(([atual, anterior]) => ({ atual, anterior }))
            : undefined,
    ]);

    return {
        mes,
        dicas: montarDicas({
            tipo,
            hoje,
            linhas: linhas.map((l) => ({ ...l, status: l.status === "pago" ? "pago" : "pendente" })),
            recebidas,
        }),
    };
}
