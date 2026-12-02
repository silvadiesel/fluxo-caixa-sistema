import { NextRequest } from "next/server";
import { and, asc, count, desc, eq, gte, lte, ne, sql, sum } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db/connection";
import { despesa } from "@/db/schema/despesa";
import { receita } from "@/db/schema/receita";
import { requireUser } from "@/lib/auth/guard";
import { ok, readQuery } from "@/lib/https";
import type { StatusLancamento, TipoLancamento } from "@/lib/types/lancamento.types";
import type { ItemResumo, Pendentes, ResumoTelaInicial, TotaisDoMes } from "@/lib/types/resumo.types";
import { centavos, mesesAnteriores } from "@/lib/utils/resumoUtils";

// sum() do SQLite volta como string ou null.
const numeroEmCentavos = (valor: unknown) => centavos(Number(valor ?? 0));

const querySchema = z.object({ hoje: z.iso.date() }).strict();

type Tabela = typeof receita | typeof despesa;

// "YYYY-MM-31" serve de limite superior para qualquer mês: a comparação é de texto.
const fimDoMes = (mes: string) => `${mes}-31`;

async function porMes(tabela: Tabela, userId: number, meses: string[]) {
    const mes = sql<string>`substr(${tabela.data}, 1, 7)`;
    const linhas = await db
        .select({
            mes,
            pago: sum(sql`case when ${tabela.status} = 'pago' then ${tabela.valor} else 0 end`),
            quantidadePagos: count(sql`case when ${tabela.status} = 'pago' then 1 end`),
            pendente: sum(sql`case when ${tabela.status} = 'pendente' then ${tabela.valor} else 0 end`),
        })
        .from(tabela)
        .where(
            and(
                eq(tabela.usuarioId, userId),
                ne(tabela.status, "cancelado"),
                gte(tabela.data, `${meses[0]}-01`),
                lte(tabela.data, fimDoMes(meses[meses.length - 1])),
            ),
        )
        .groupBy(mes);

    const porChave = new Map(linhas.map((l) => [l.mes, l]));
    return meses.map((m) => {
        const l = porChave.get(m);
        const pago = numeroEmCentavos(l?.pago);
        const pendente = numeroEmCentavos(l?.pendente);
        return {
            mes: m,
            pago,
            quantidadePagos: Number(l?.quantidadePagos ?? 0),
            pendente,
            total: centavos(pago + pendente),
        };
    });
}

async function pendentes(tabela: Tabela, userId: number, mes: string, hoje: string): Promise<Pendentes> {
    const [linha] = await db
        .select({
            valor: sum(tabela.valor),
            quantidade: count(),
            emAtraso: count(sql`case when ${tabela.data} < ${hoje} then 1 end`),
        })
        .from(tabela)
        .where(
            and(
                eq(tabela.usuarioId, userId),
                eq(tabela.status, "pendente"),
                lte(tabela.data, fimDoMes(mes)),
            ),
        );
    return {
        valor: numeroEmCentavos(linha?.valor),
        quantidade: Number(linha?.quantidade ?? 0),
        emAtraso: Number(linha?.emAtraso ?? 0),
    };
}

async function maiorImpacto(userId: number, mes: string) {
    const total = sum(despesa.valor);
    const [linha] = await db
        .select({ categoria: despesa.categoria, valor: total })
        .from(despesa)
        .where(
            and(
                eq(despesa.usuarioId, userId),
                ne(despesa.status, "cancelado"),
                gte(despesa.data, `${mes}-01`),
                lte(despesa.data, fimDoMes(mes)),
            ),
        )
        .groupBy(despesa.categoria)
        .orderBy(desc(total), asc(despesa.categoria))
        .limit(1);
    return linha ? { categoria: linha.categoria, valor: numeroEmCentavos(linha.valor) } : null;
}

const colunasItem = (tabela: Tabela) => ({
    id: tabela.id,
    descricao: tabela.descricao,
    categoria: tabela.categoria,
    valor: tabela.valor,
    data: tabela.data,
    status: tabela.status,
});

function paraItem(tipo: TipoLancamento) {
    return (linha: Omit<ItemResumo, "tipo" | "status"> & { status: string }): ItemResumo => ({
        ...linha,
        tipo,
        valor: numeroEmCentavos(linha.valor),
        status: linha.status as StatusLancamento,
    });
}

async function ultimas(tabela: Tabela, tipo: TipoLancamento, userId: number, hoje: string, limite: number) {
    const linhas = await db
        .select(colunasItem(tabela))
        .from(tabela)
        .where(and(eq(tabela.usuarioId, userId), ne(tabela.status, "cancelado"), lte(tabela.data, hoje)))
        .orderBy(desc(tabela.data), desc(tabela.id))
        .limit(limite);
    return linhas.map(paraItem(tipo));
}

async function vencimentos(tabela: Tabela, tipo: TipoLancamento, userId: number, limite: number) {
    const linhas = await db
        .select(colunasItem(tabela))
        .from(tabela)
        .where(and(eq(tabela.usuarioId, userId), eq(tabela.status, "pendente")))
        .orderBy(asc(tabela.data), asc(tabela.id))
        .limit(limite);
    return linhas.map(paraItem(tipo));
}

const totais = ({ pago, quantidadePagos, pendente, total }: TotaisDoMes): TotaisDoMes => ({
    pago,
    quantidadePagos,
    pendente,
    total,
});

const maisNovoPrimeiro = (a: ItemResumo, b: ItemResumo) =>
    b.data.localeCompare(a.data) || b.id - a.id;

export async function GET(req: NextRequest) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const { data: q, error } = readQuery(req, querySchema);
    if (error || !q) return error!;

    const hoje = q.hoje;
    const meses = mesesAnteriores(hoje.slice(0, 7), 6);
    const mes = meses[5];

    const [
        receitasPorMes,
        despesasPorMes,
        aReceber,
        aPagar,
        impacto,
        ultimasReceitas,
        ultimasDespesas,
        receitasPendentes,
        despesasPendentes,
    ] = await Promise.all([
        porMes(receita, userId, meses),
        porMes(despesa, userId, meses),
        pendentes(receita, userId, mes, hoje),
        pendentes(despesa, userId, mes, hoje),
        maiorImpacto(userId, mes),
        ultimas(receita, "receita", userId, hoje, 4),
        ultimas(despesa, "despesa", userId, hoje, 4),
        vencimentos(receita, "receita", userId, 3),
        vencimentos(despesa, "despesa", userId, 3),
    ]);

    const resumo: ResumoTelaInicial = {
        mes,
        entradas: totais(receitasPorMes[5]),
        saidas: totais(despesasPorMes[5]),
        maiorImpacto: impacto,
        aReceber,
        aPagar,
        mesAnterior: { entradas: receitasPorMes[4].pago, saidas: despesasPorMes[4].pago },
        proximosVencimentos: [...receitasPendentes, ...despesasPendentes]
            .sort((a, b) => a.data.localeCompare(b.data) || a.id - b.id)
            .slice(0, 3),
        ultimasReceitas: ultimasReceitas.slice(0, 3),
        ultimasDespesas: ultimasDespesas.slice(0, 3),
        ultimasAtividades: [...ultimasReceitas, ...ultimasDespesas].sort(maisNovoPrimeiro).slice(0, 4),
        seisMeses: meses.map((m, i) => ({
            mes: m,
            entradas: receitasPorMes[i].pago,
            saidas: despesasPorMes[i].pago,
        })),
    };

    return ok(resumo);
}
