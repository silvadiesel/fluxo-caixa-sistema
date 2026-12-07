"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { moeda } from "@/lib/utils/resumoUtils";
import { formatarPercentual, type GrupoDre, type ItemDre, type LinhaDre } from "../relatorioUtils";

type Variante = "computador" | "celular";

type DreTabelaProps = {
    itens: ItemDre[];
    abertosIniciais: Record<GrupoDre["id"], boolean>;
    variante?: Variante;
    className?: string;
};

// No computador as colunas de valor têm largura fixa; no celular o valor encosta no percentual.
const colunas: Record<Variante, string> = {
    computador: "grid grid-cols-[minmax(0,1fr)_9.5rem_4.5rem] items-center gap-2.5 px-3",
    celular: "flex items-center gap-2 px-1.5",
};
const valorClasse = "text-right whitespace-nowrap tabular-nums";
const percentualClasse: Record<Variante, string> = {
    computador: "text-right text-xs font-bold whitespace-nowrap text-muted-foreground tabular-nums",
    celular: "w-11.5 shrink-0 text-right text-[11.5px] font-bold whitespace-nowrap text-muted-foreground tabular-nums",
};
const rotuloClasse: Record<Variante, string> = { computador: "truncate", celular: "min-w-0 flex-1 truncate" };

export function DreTabela({ itens, abertosIniciais, variante = "computador", className }: DreTabelaProps) {
    // Abrir e fechar é só visual; por isso o estado fica aqui e não no hook da rota.
    const [abertos, setAbertos] = useState(abertosIniciais);
    const v = variante;

    return (
        <div className={className}>
            {v === "computador" && (
                <div className={cn(colunas[v], "pb-2.5 text-[11px] font-extrabold tracking-[0.07em] text-muted-foreground uppercase")}>
                    <span />
                    <span className="text-right">Valor</span>
                    <span className="text-right">% rec. líq.</span>
                </div>
            )}
            {itens.map((item, i) => {
                if (item.tipo === "linha") {
                    return <Linha key={item.linha.rotulo} v={v} linha={item.linha} primeira={i === 0} forte={item.destaque === "receitaBruta"} />;
                }
                if (item.tipo === "total") return <Total key={item.linha.rotulo} v={v} linha={item.linha} final={item.final} />;
                const { grupo } = item;
                const aberto = abertos[grupo.id];
                const quantidade = `${grupo.linhas.length} ${grupo.linhas.length === 1 ? "linha" : "linhas"}`;
                return (
                    <div key={grupo.id}>
                        <button type="button" aria-expanded={aberto}
                            onClick={() => setAbertos((atual) => ({ ...atual, [grupo.id]: !atual[grupo.id] }))}
                            className={cn(colunas[v], "w-full cursor-pointer rounded-xl text-left font-extrabold outline-none hover:bg-background focus-visible:ring-2 focus-visible:ring-ring",
                                v === "computador" ? "mt-1 py-3.25 text-[13.5px]" : "min-h-11 py-2.5 text-[13.5px]")}>
                            <span className={cn("flex min-w-0 items-center gap-1.5", v === "celular" && "flex-1")}>
                                <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-muted-foreground transition-transform", !aberto && "-rotate-90")} />
                                {v === "computador" ? (
                                    <span title={`${grupo.titulo} · ${quantidade}`} className="truncate">{grupo.titulo} · {quantidade}</span>
                                ) : (
                                    <span className="min-w-0 leading-tight">
                                        <span className="block">{grupo.titulo}</span>
                                        <small className="block text-[11px] font-semibold text-[#8a94a6]">{quantidade}</small>
                                    </span>
                                )}
                            </span>
                            <span className={cn(valorClasse, "font-titulo", v === "computador" ? "text-sm" : "text-[13.5px]")}>− {moeda(grupo.total)}</span>
                            <span className={percentualClasse[v]}>{formatarPercentual(grupo.percentual)}</span>
                        </button>
                        {/* Uma categoria solta pode ter o nome de uma linha fixa ("Despesas Pessoais"): a key é a posição. */}
                        {aberto && grupo.linhas.map((linha, j) => <Linha key={j} v={v} linha={linha} sub />)}
                    </div>
                );
            })}
        </div>
    );
}

type LinhaProps = { v: Variante; linha: LinhaDre; primeira?: boolean; forte?: boolean; sub?: boolean };

function Linha({ v, linha, primeira, forte, sub }: LinhaProps) {
    return (
        <div className={cn(colunas[v],
            v === "computador" ? "py-3.25 text-[13.5px]" : sub ? "py-2 pl-7 text-[13px]" : "py-2.75 text-[13.5px]",
            v === "computador" && !primeira && "border-t-2 border-dashed border-divisoria",
            forte ? "font-extrabold" : "font-semibold text-[#55607a]")}>
            <span title={linha.rotulo} className={rotuloClasse[v]}>{linha.rotulo}</span>
            <span className={cn(valorClasse, "font-titulo text-foreground", v === "computador" ? "font-bold" : "font-extrabold")}>{moeda(linha.valor)}</span>
            <span className={percentualClasse[v]}>{formatarPercentual(linha.percentual)}</span>
        </div>
    );
}

function Total({ v, linha, final }: { v: Variante; linha: LinhaDre; final?: boolean }) {
    const tamanhos = v === "computador"
        ? { faixa: final ? "mt-4.5 py-4.5 text-base" : "mt-3.5 mb-2 py-3.5 text-[14.5px]", valor: final ? "text-[19px]" : "text-base" }
        : { faixa: final ? "my-1.25 py-3.75 text-[13.5px]" : "my-1.25 py-3 text-[13.5px]", valor: final ? "text-base" : "text-[13.5px]" };
    return (
        <div className={cn(colunas[v], "rounded-[14px] font-extrabold", final ? "bg-lima" : "bg-background", tamanhos.faixa, v === "celular" && "px-2.5")}>
            <span className={rotuloClasse[v]}>{linha.rotulo}</span>
            <span className={cn(valorClasse, "font-titulo", tamanhos.valor)}>{moeda(linha.valor)}</span>
            <span className={cn(percentualClasse[v], final && "text-[#3f6212]")}>{formatarPercentual(linha.percentual)}</span>
        </div>
    );
}
