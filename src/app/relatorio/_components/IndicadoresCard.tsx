import { useId } from "react";
import type { Indicadores } from "@/lib/types/relatorio.types";
import { cn } from "@/lib/utils";
import { classificarMargem, formatarPercentual } from "../relatorioUtils";

type IndicadoresCardProps = {
    indicadores: Indicadores;
    receitaLiquida: number;
    variante?: "computador" | "celular";
    className?: string;
};

const MARGENS = [
    { chave: "margemBruta", nome: "Margem Bruta", formula: "Lucro Bruto / Receita Líquida" },
    { chave: "margemOperacional", nome: "Margem Operacional", formula: "Lucro Operacional / Receita Líquida" },
    { chave: "margemLiquida", nome: "Margem Líquida", formula: "Lucro Líquido / Receita Líquida" },
] as const;

export function IndicadoresCard({ indicadores, receitaLiquida, variante = "computador", className }: IndicadoresCardProps) {
    // Sem receita líquida a API devolve 0%, que ali não quer dizer "Regular": fica sem classificação e sem barra.
    const temBase = receitaLiquida > 0;
    const celular = variante === "celular";
    const tituloId = useId();
    return (
        <section aria-labelledby={tituloId} className={cn("bg-card ring-1 ring-border", celular ? "rounded-3xl p-4" : "rounded-bloco px-5.5 py-5", className)}>
            <h2 id={tituloId} className={cn("font-titulo font-extrabold", celular ? "mb-2.5 text-base tracking-[-0.01em]" : "mb-0.5 text-[17px] tracking-[-0.02em]")}>
                Indicadores de Performance
            </h2>
            {!celular && <p className="mb-1 text-[12.5px] font-semibold text-muted-foreground">Principais métricas financeiras</p>}
            <ul>
                {MARGENS.map(({ chave, nome, formula }) => {
                    const valor = indicadores[chave];
                    const classificacao = classificarMargem(valor);
                    const percentual = formatarPercentual(temBase ? valor : null, 2);
                    const barra = temBase && (
                        <div aria-hidden className={cn("h-2.25 overflow-hidden rounded-full", celular ? "col-span-2 mt-1.5 bg-divisoria" : "mt-1.75 bg-background")}>
                            <span className="block h-full rounded-full bg-lima-forte" style={{ width: `${Math.min(100, Math.max(0, valor))}%` }} />
                        </div>
                    );
                    if (celular) {
                        return (
                            <li key={chave} aria-label={nome} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-2.5 border-t border-[#e3e8ee] py-3 first:border-t-0 first:pt-0.5">
                                <div className="min-w-0">
                                    <b className="text-[14.5px]">{nome}</b>
                                    <span className="block text-xs font-semibold text-muted-foreground">{formula}</span>
                                </div>
                                <p className="text-right font-titulo text-xl font-extrabold whitespace-nowrap tabular-nums">
                                    {percentual}
                                    {temBase && <small className="block font-sans text-[11px] font-bold text-[#4f7d0c]">{classificacao.texto}</small>}
                                </p>
                                {barra}
                            </li>
                        );
                    }
                    return (
                        <li key={chave} aria-label={nome} className="border-t-2 border-dashed border-divisoria py-2.75 first:border-t-0">
                            <div className="flex flex-wrap items-baseline gap-2 text-sm font-extrabold">
                                {nome}
                                {temBase && (
                                    <span className={cn("rounded-full px-2.25 py-0.75 text-[11px] font-extrabold", classificacao.classe)}>
                                        {classificacao.texto}
                                    </span>
                                )}
                                <b className="ml-auto font-titulo text-[19px] font-extrabold tabular-nums">{percentual}</b>
                            </div>
                            <small className="text-xs font-medium text-muted-foreground">{formula}</small>
                            {barra}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
