import { and, asc, avg, count, desc, eq, gt, gte, lt, lte, ne, sql, sum, type SQL } from "drizzle-orm";
import { db } from "@/db/connection";
import type { despesa } from "@/db/schema/despesa";
import type { receita } from "@/db/schema/receita";
import type { ResumoLancamentos, TotalQtd } from "@/lib/types/lancamentoLista.types";
import { filtroTexto } from "@/lib/utils/busca";
import { limitesDoPeriodo, periodoAnterior, somarDias } from "@/lib/utils/periodo";
import { centavos, mesesAnteriores } from "@/lib/utils/resumoUtils";
import type { ResumoQuery } from "@/lib/validator/lancamentoListaValidator";

const numeroEmCentavos = (valor: string | null | undefined) => centavos(Number(valor ?? 0));

function totalQtd(linha: { valor: string | null; quantidade: number }): TotalQtd {
    return { valor: numeroEmCentavos(linha.valor), quantidade: linha.quantidade };
}

export async function resumirLancamentos(
    tabela: typeof receita | typeof despesa,
    userId: number,
    q: ResumoQuery,
): Promise<ResumoLancamentos> {
    const soma = sum(tabela.valor);
    const mes = sql<string>`substr(${tabela.data}, 1, 7)`;
    const pago = eq(tabela.status, "pago");
    const pendente = eq(tabela.status, "pendente");

    function entreDatas({ dataInicial, dataFinal }: { dataInicial: string; dataFinal: string }) {
        return and(gte(tabela.data, dataInicial), lte(tabela.data, dataFinal));
    }

    function totaisQuando(condicao: SQL) {
        return {
            valor: sum(sql`case when ${condicao} then ${tabela.valor} end`),
            quantidade: count(sql`case when ${condicao} then 1 end`),
        };
    }

    const de = q.dataInicial.slice(0, 7);
    const ate = q.dataFinal.slice(0, 7);
    const anterior = periodoAnterior(de, ate);
    const meses = mesesAnteriores(ate, 6);
    const intervalo = entreDatas(q);
    const intervaloAnterior = entreDatas(limitesDoPeriodo(anterior.de, anterior.ate));
    const passado = lt(tabela.data, q.hoje);
    const atraso = and(pendente, passado);
    const dono = eq(tabela.usuarioId, userId);
    const base = and(dono, ne(tabela.status, "cancelado"));
    const noPeriodo = and(base, intervalo);
    const categoria = q.categoria ? eq(tabela.categoria, q.categoria) : undefined;
    const busca = q.texto ? filtroTexto(q.texto, tabela.descricao, tabela.observacoes) : undefined;
    const recorte = q.atrasadas === "1" ? atraso : intervalo;
    // Com o filtro "Cancelado", o rodapé conta as canceladas que a lista mostra.
    const status = q.status ? eq(tabela.status, q.status) : ne(tabela.status, "cancelado");
    const filtrosLista = and(dono, categoria, busca, status, recorte);
    const totais = { valor: soma, quantidade: count() };
    const totaisPagos = totaisQuando(pago);
    const totaisPendentes = totaisQuando(pendente);

    const [
        [periodo],
        porCategoria,
        categoriasAnteriores,
        [anteriorRow],
        porMesPago,
        [contagem],
        [atrasadas],
        atrasadasPorMes,
        [proximos7],
        [lista],
    ] = await Promise.all([
        db.select({ ...totais, pago: totaisPagos.valor, pendente: totaisPendentes.valor, media: avg(tabela.valor) })
            .from(tabela).where(noPeriodo),
        db.select({ categoria: tabela.categoria, valor: soma })
            .from(tabela).where(noPeriodo).groupBy(tabela.categoria)
            .orderBy(desc(soma), asc(tabela.categoria)),
        db.select({ categoria: tabela.categoria, valor: soma })
            .from(tabela).where(and(base, intervaloAnterior)).groupBy(tabela.categoria),
        db.select({ valor: soma }).from(tabela).where(and(base, pago, intervaloAnterior)),
        db.select({ mes, valor: soma }).from(tabela)
            .where(and(base, pago, entreDatas(limitesDoPeriodo(meses[0], ate)))).groupBy(mes),
        db.select({ todos: count(), pago: totaisPagos.quantidade, pendente: totaisPendentes.quantidade })
            .from(tabela).where(and(base, recorte, categoria, busca)),
        db.select(totais).from(tabela).where(and(base, atraso)),
        db.select({ mes, quantidade: count() })
            .from(tabela).where(and(base, atraso)).groupBy(mes).orderBy(asc(mes)),
        db.select(totais).from(tabela)
            .where(and(dono, pendente, gte(tabela.data, q.hoje), lte(tabela.data, somarDias(q.hoje, 7)))),
        db.select({
            encontradas: totais,
            hoje: totaisQuando(eq(tabela.data, q.hoje)),
            proximas: totaisQuando(gt(tabela.data, q.hoje)),
            anteriores: totaisQuando(passado),
        }).from(tabela).where(filtrosLista),
    ]);

    const pagoNoPeriodo = numeroEmCentavos(periodo.pago);
    const pagoPorMes = new Map(porMesPago.map((linha) => [linha.mes, linha.valor]));
    const valorAnteriorPorCategoria = new Map(categoriasAnteriores.map(({ categoria, valor }) => [categoria, valor]));
    return {
        periodo: {
            total: numeroEmCentavos(periodo.valor),
            pago: pagoNoPeriodo,
            pendente: numeroEmCentavos(periodo.pendente),
            quantidade: periodo.quantidade,
            media: numeroEmCentavos(periodo.media),
        },
        porCategoria: porCategoria.map((linha) => ({
            categoria: linha.categoria,
            valor: numeroEmCentavos(linha.valor),
            valorAnterior: numeroEmCentavos(valorAnteriorPorCategoria.get(linha.categoria)),
        })),
        comparacao: {
            pago: pagoNoPeriodo,
            pagoAnterior: numeroEmCentavos(anteriorRow.valor),
        },
        seisMeses: meses.map((mes) => ({ mes, pago: numeroEmCentavos(pagoPorMes.get(mes)) })),
        contagem,
        atrasadas: { ...totalQtd(atrasadas), porMes: atrasadasPorMes },
        proximos7: totalQtd(proximos7),
        encontradas: totalQtd(lista.encontradas),
        blocos: {
            hoje: totalQtd(lista.hoje),
            proximas: totalQtd(lista.proximas),
            anteriores: totalQtd(lista.anteriores),
        },
    };
}
