import type { NextRequest } from "next/server";
import { and, asc, avg, count, desc, eq, gt, gte, lt, lte, ne, sql, sum, type SQL } from "drizzle-orm";
import { db } from "@/db/connection";
import { receita } from "@/db/schema/receita";
import { requireUser } from "@/lib/auth/guard";
import { ok, readQuery } from "@/lib/https";
import type { ResumoReceitas, TotalQtd } from "@/lib/types/receitaLista.types";
import { filtroTexto } from "@/lib/utils/busca";
import { limitesDoPeriodo, periodoAnterior } from "@/lib/utils/periodo";
import { centavos, mesesAnteriores } from "@/lib/utils/resumoUtils";
import { resumoReceitasQuerySchema } from "@/lib/validator/receitaValidator";

const numeroEmCentavos = (valor: string | null | undefined) => centavos(Number(valor ?? 0));
const soma = sum(receita.valor);
const mes = sql<string>`substr(${receita.data}, 1, 7)`;
const pago = eq(receita.status, "pago");
const pendente = eq(receita.status, "pendente");

function entreDatas({ dataInicial, dataFinal }: { dataInicial: string; dataFinal: string }) {
    return and(gte(receita.data, dataInicial), lte(receita.data, dataFinal));
}

function totaisQuando(condicao: SQL) {
    return {
        valor: sum(sql`case when ${condicao} then ${receita.valor} end`),
        quantidade: count(sql`case when ${condicao} then 1 end`),
    };
}

function totalQtd(linha: { valor: string | null; quantidade: number }): TotalQtd {
    return { valor: numeroEmCentavos(linha.valor), quantidade: linha.quantidade };
}

export async function GET(req: NextRequest) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const { data: q, error } = readQuery(req, resumoReceitasQuerySchema);
    if (error || !q) return error!;

    const de = q.dataInicial.slice(0, 7);
    const ate = q.dataFinal.slice(0, 7);
    const anterior = periodoAnterior(de, ate);
    const meses = mesesAnteriores(ate, 6);
    const intervalo = entreDatas(q);
    const passado = lt(receita.data, q.hoje);
    const atraso = and(pendente, passado);
    const dono = eq(receita.usuarioId, userId);
    const base = and(dono, ne(receita.status, "cancelado"));
    const noPeriodo = and(base, intervalo);
    const categoria = q.categoria ? eq(receita.categoria, q.categoria) : undefined;
    const busca = q.texto ? filtroTexto(q.texto, receita.descricao, receita.observacoes) : undefined;
    const recorte = q.atrasadas === "1" ? atraso : intervalo;
    // Com o filtro "Cancelado", o rodapé conta as canceladas que a lista mostra.
    const status = q.status ? eq(receita.status, q.status) : ne(receita.status, "cancelado");
    const filtrosLista = and(dono, categoria, busca, status, recorte);
    const totais = { valor: soma, quantidade: count() };
    const recebido = totaisQuando(pago);
    const aReceber = totaisQuando(pendente);

    const [
        [periodo],
        porCategoria,
        [anteriorRow],
        porMesRecebido,
        [contagem],
        [atrasadas],
        atrasadasPorMes,
        [lista],
    ] = await Promise.all([
        db.select({ ...totais, recebido: recebido.valor, aReceber: aReceber.valor, media: avg(receita.valor) })
            .from(receita).where(noPeriodo),
        db.select({ categoria: receita.categoria, valor: soma })
            .from(receita).where(noPeriodo).groupBy(receita.categoria)
            .orderBy(desc(soma), asc(receita.categoria)),
        db.select({ valor: soma }).from(receita)
            .where(and(base, pago, entreDatas(limitesDoPeriodo(anterior.de, anterior.ate)))),
        db.select({ mes, valor: soma }).from(receita)
            .where(and(base, pago, entreDatas(limitesDoPeriodo(meses[0], ate)))).groupBy(mes),
        db.select({ todos: count(), recebido: recebido.quantidade, pendente: aReceber.quantidade })
            .from(receita).where(and(base, recorte, categoria, busca)),
        db.select(totais).from(receita).where(and(base, atraso)),
        db.select({ mes, quantidade: count() })
            .from(receita).where(and(base, atraso)).groupBy(mes).orderBy(asc(mes)),
        db.select({
            encontradas: totais,
            hoje: totaisQuando(eq(receita.data, q.hoje)),
            proximas: totaisQuando(gt(receita.data, q.hoje)),
            anteriores: totaisQuando(passado),
        }).from(receita).where(filtrosLista),
    ]);

    const recebidoNoPeriodo = numeroEmCentavos(periodo.recebido);
    const recebidoPorMes = new Map(porMesRecebido.map((linha) => [linha.mes, linha.valor]));
    const resumo: ResumoReceitas = {
        periodo: {
            total: numeroEmCentavos(periodo.valor),
            recebido: recebidoNoPeriodo,
            aReceber: numeroEmCentavos(periodo.aReceber),
            quantidade: periodo.quantidade,
            media: numeroEmCentavos(periodo.media),
        },
        porCategoria: porCategoria.map((linha) => ({
            categoria: linha.categoria,
            valor: numeroEmCentavos(linha.valor),
        })),
        comparacao: {
            recebido: recebidoNoPeriodo,
            recebidoAnterior: numeroEmCentavos(anteriorRow.valor),
        },
        seisMeses: meses.map((mes) => ({ mes, recebido: numeroEmCentavos(recebidoPorMes.get(mes)) })),
        contagem,
        atrasadas: { ...totalQtd(atrasadas), porMes: atrasadasPorMes },
        encontradas: totalQtd(lista.encontradas),
        blocos: {
            hoje: totalQtd(lista.hoje),
            proximas: totalQtd(lista.proximas),
            anteriores: totalQtd(lista.anteriores),
        },
    };

    return ok(resumo);
}
