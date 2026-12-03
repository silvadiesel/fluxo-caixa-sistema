import type { ResumoReceitas } from "@/lib/types/receitaLista.types";
import { cn } from "@/lib/utils";
import { mesCurto, moeda, variacaoPercentual } from "@/lib/utils/resumoUtils";
import { LoadingDots } from "./LoadingDots";

type PeriodComparisonCardProps = {
    umMes: boolean;
    ultimoMes: string;
    comparacao?: ResumoReceitas["comparacao"];
    meses?: ResumoReceitas["seisMeses"];
    erro: boolean;
};

export function PeriodComparisonCard({ umMes, ultimoMes, comparacao, meses, erro }: PeriodComparisonCardProps) {
    const variacao = comparacao ? variacaoPercentual(comparacao.recebido, comparacao.recebidoAnterior) : null;
    const diferenca = comparacao && variacao !== null ? comparacao.recebido - comparacao.recebidoAnterior : undefined;
    const maiorValor = Math.max(1, ...(meses ?? []).map(({ recebido }) => recebido));

    return (
        <section aria-labelledby="titulo-comparacao-receitas" className="min-w-0 rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border xl:col-span-3">
            <h2 id="titulo-comparacao-receitas" className="text-[11.5px] font-extrabold tracking-[0.07em] text-muted-foreground uppercase">
                {umMes ? "Comparação com o mês anterior" : "Comparação com o período anterior"}
            </h2>
            {erro ? <p className="mt-2 text-sm text-muted-foreground">Não foi possível carregar</p> : (
                <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5">
                    <p className="font-titulo text-[22px] font-extrabold tracking-[-0.03em] whitespace-nowrap tabular-nums">
                        {!comparacao ? <LoadingDots /> : diferenca === undefined ? moeda(diferenca) : `${diferenca > 0 ? "+ " : diferenca < 0 ? "− " : ""}${moeda(Math.abs(diferenca))}`}
                    </p>
                    {diferenca !== undefined && variacao !== null && (
                        <span className={cn("rounded-full px-2 py-0.75 text-[11.5px] font-extrabold whitespace-nowrap",
                            diferenca > 0 ? "bg-lima text-lime-800" : diferenca < 0 ? "bg-coral text-orange-800" : "bg-background text-muted-foreground")}>
                            {diferenca > 0 ? "▲ " : diferenca < 0 ? "▼ " : ""}{Math.abs(variacao)}%
                        </span>
                    )}
                </div>
            )}
            {!!meses?.length && (
                <ul aria-label="Recebido nos últimos seis meses" className="mt-2.5 flex gap-2.5">
                    {meses.map(({ mes, recebido }) => (
                        <li key={mes} className="min-w-0 flex-1 text-center text-[11px] font-bold text-muted-foreground">
                            <div className="flex h-18.5 items-end">
                                <span aria-hidden className={cn("w-full rounded-t-lg rounded-b-[3px]", mes === ultimoMes ? "bg-lima-forte" : "bg-lima/55")}
                                    style={{ height: `${recebido / maiorValor * 100}%` }} />
                            </div>
                            <span title={moeda(recebido)} className="mt-1.25 block">{mesCurto(mes)}<span className="sr-only"> {moeda(recebido)}</span></span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
