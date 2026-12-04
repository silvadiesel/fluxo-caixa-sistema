import { useId } from "react";
import { cn } from "@/lib/utils";
import { mesCurto, moeda } from "@/lib/utils/resumoUtils";
import type { ComparacaoPeriodo } from "@/lib/utils/listaLancamentos";
import { LoadingDots } from "./LoadingDots";

type PeriodComparisonCardProps = {
    titulo: string;
    classeSelo(diferenca: number): string;
    classesBarra: { atual: string; outras: string };
    rotuloBarras: string;
    comparacao?: ComparacaoPeriodo;
    erro: boolean;
};

export function PeriodComparisonCard({ titulo, comparacao, classeSelo, classesBarra, rotuloBarras, erro }: PeriodComparisonCardProps) {
    const tituloId = useId();
    const diferenca = comparacao?.diferenca ?? null;
    const variacao = comparacao?.variacao ?? null;
    const barras = comparacao?.barras;

    return (
        <section aria-labelledby={tituloId} className="min-w-0 rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border xl:col-span-3">
            <h2 id={tituloId} className="text-[11.5px] font-extrabold tracking-[0.07em] text-muted-foreground uppercase">
                {titulo}
            </h2>
            {erro ? <p className="mt-2 text-sm text-muted-foreground">Não foi possível carregar</p> : (
                <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5">
                    <p className="font-titulo text-[22px] font-extrabold tracking-[-0.03em] whitespace-nowrap tabular-nums">
                        {!comparacao ? <LoadingDots /> : diferenca === null ? moeda(undefined) : `${diferenca > 0 ? "+ " : diferenca < 0 ? "− " : ""}${moeda(Math.abs(diferenca))}`}
                    </p>
                    {diferenca !== null && variacao !== null && (
                        <span className={cn("rounded-full px-2 py-0.75 text-[11.5px] font-extrabold whitespace-nowrap",
                            classeSelo(diferenca))}>
                            {diferenca > 0 ? "▲ " : diferenca < 0 ? "▼ " : ""}{Math.abs(variacao)}%
                        </span>
                    )}
                </div>
            )}
            {!!barras?.length && (
                <ul aria-label={rotuloBarras} className="mt-2.5 flex gap-2.5">
                    {barras.map(({ mes, pago, altura, atual }) => (
                        <li key={mes} className="min-w-0 flex-1 text-center text-[11px] font-bold text-muted-foreground">
                            <div className="flex h-18.5 items-end">
                                <span aria-hidden className={cn("w-full rounded-t-lg rounded-b-[3px]", atual ? classesBarra.atual : classesBarra.outras)}
                                    style={{ height: `${altura}%` }} />
                            </div>
                            <span title={moeda(pago)} className="mt-1.25 block">{mesCurto(mes)}<span className="sr-only"> {moeda(pago)}</span></span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
