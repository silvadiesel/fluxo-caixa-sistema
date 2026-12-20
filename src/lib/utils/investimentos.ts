import dayjs from "@/lib/config/dayjs.config";
import type { Investimento, ValorAnotado } from "@/lib/types/investimento.types";
import { centavos, mesesAnteriores } from "./resumoUtils";

/** Do mais recente para o mais antigo; na mesma data, o anotado por último vem antes. */
export function ordenarValores(valores: ValorAnotado[]): ValorAnotado[] {
    return [...valores].sort((a, b) => b.data.localeCompare(a.data) || b.id - a.id);
}

export function valorAtual(inv: Investimento): ValorAnotado | null {
    return ordenarValores(inv.valores)[0] ?? null;
}

/** Diferença para o valor anotado antes. Junta depósito e rendimento: o texto diz "cresceu", nunca "rendeu". */
export function variacao(inv: Investimento): { valor: number; desde: string } | null {
    const [atual, anterior] = ordenarValores(inv.valores);
    if (!atual || !anterior) return null;
    return { valor: centavos(atual.valor - anterior.valor), desde: anterior.data };
}

function valorEm(inv: Investimento, data: string): number | null {
    return ordenarValores(inv.valores).find((v) => v.data <= data)?.valor ?? null;
}

/** Soma do que havia em cada investimento na data; null se nenhum tinha valor anotado até ali. */
function totalEm(invs: Investimento[], data: string): number | null {
    const valores = invs.map((inv) => valorEm(inv, data)).filter((v): v is number => v !== null);
    return valores.length ? centavos(valores.reduce((s, v) => s + v, 0)) : null;
}

export function totalAtual(invs: Investimento[]): number {
    return centavos(invs.reduce((s, inv) => s + (valorAtual(inv)?.valor ?? 0), 0));
}

function fimDoMes(mes: string): string {
    return dayjs(`${mes}-01`).endOf("month").format("YYYY-MM-DD");
}

export function variacaoDesdeMesAnterior(invs: Investimento[], hoje: string): number | null {
    const [mesAnterior] = mesesAnteriores(hoje.slice(0, 7), 2);
    const antes = totalEm(invs, fimDoMes(mesAnterior));
    const agora = totalEm(invs, hoje);
    return antes === null || agora === null ? null : centavos(agora - antes);
}

/** Total no fim de cada um dos últimos `meses` (o mês atual vai até hoje), sem os meses antes do primeiro valor. */
export function evolucao(invs: Investimento[], hoje: string, meses: number): { mes: string; total: number }[] {
    const pontos = mesesAnteriores(hoje.slice(0, 7), meses).map((mes) => {
        const fim = fimDoMes(mes);
        return { mes, total: totalEm(invs, fim < hoje ? fim : hoje) };
    });
    const primeiro = pontos.findIndex((p) => p.total !== null);
    if (primeiro === -1) return [];
    return pontos.slice(primeiro).map((p) => ({ mes: p.mes, total: p.total ?? 0 }));
}
