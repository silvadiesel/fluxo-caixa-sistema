import { useId } from "react";
import { cn } from "@/lib/utils";
import { mesCurto, moeda, nomeDoMes } from "@/lib/utils/resumoUtils";
import type { ComparacaoPeriodo } from "@/lib/utils/listaLancamentos";
import { Esqueleto, EsqueletoForma } from "@/components/Esqueleto";

type PeriodComparisonCardProps = {
    titulo: string;
    classeSelo(diferenca: number): string;
    classesBarra: { atual: string; outras: string };
    rotuloBarras: string;
    rotuloValor: string;
    comparacao?: ComparacaoPeriodo;
    erro: boolean;
};

export function PeriodComparisonCard({ titulo, comparacao, classeSelo, classesBarra, rotuloBarras, rotuloValor, erro }: PeriodComparisonCardProps) {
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
                        {!comparacao ? <Esqueleto /> : diferenca === null ? moeda(undefined) : `${diferenca > 0 ? "+ " : diferenca < 0 ? "− " : ""}${moeda(Math.abs(diferenca))}`}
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
                    {barras.map(({ mes, pago, altura, atual }, i) => (
                        <li key={mes} tabIndex={0}
                            className="group relative min-w-0 flex-1 cursor-default rounded-lg text-center text-[11px] font-bold text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
                            {/* Só leitor de tela; o tooltip repete o texto para quem vê e fica fora da árvore de acessibilidade. */}
                            <span className="sr-only">{nomeDoMes(mes)} {mes.slice(0, 4)}: {rotuloValor} {moeda(pago)}</span>
                            <div className="flex h-18.5 items-end">
                                <span aria-hidden className={cn("w-full rounded-t-lg rounded-b-[3px]", atual ? classesBarra.atual : classesBarra.outras)}
                                    style={{ height: `${altura}%` }} />
                            </div>
                            <span aria-hidden className="mt-1.25 block">{mesCurto(mes)}</span>
                            {/* As pontas alinham pela borda da barra para o tooltip não sair do bloco. */}
                            <div role="tooltip" aria-hidden className={cn("absolute bottom-[calc(100%-20px)] z-10 hidden w-max flex-col gap-1 rounded-[14px] bg-card px-3.25 py-2.5 text-left shadow-[0_12px_30px_rgba(43,54,72,.25)] ring-1 ring-border group-hover:flex group-focus:flex",
                                i < 2 ? "left-0" : i >= barras.length - 2 ? "right-0" : "left-1/2 -translate-x-1/2")}>
                                <b className="font-titulo text-[13px] font-extrabold text-foreground capitalize">{nomeDoMes(mes)} {mes.slice(0, 4)}</b>
                                <span className="flex items-center gap-3 text-xs font-semibold text-[#55607a]">
                                    {rotuloValor}{" "}
                                    <em className="ml-auto font-titulo text-[12.5px] font-extrabold whitespace-nowrap text-foreground not-italic tabular-nums">{moeda(pago)}</em>
                                </span>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
            {!comparacao && !erro && (
                <div aria-hidden className="mt-2.5 flex gap-2.5">
                    {[45, 70, 55, 85, 60, 95].map((altura, i) => (
                        <span key={i} className="flex min-w-0 flex-1 flex-col items-center">
                            <span className="flex h-18.5 w-full items-end">
                                <EsqueletoForma className="w-full rounded-t-lg rounded-b-[3px]" style={{ height: `${altura}%` }} />
                            </span>
                            <EsqueletoForma className="mt-1.25 h-3 w-6" />
                        </span>
                    ))}
                </div>
            )}
        </section>
    );
}
