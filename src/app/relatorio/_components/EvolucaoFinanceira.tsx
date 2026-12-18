"use client";

import { Bar, BarChart, XAxis } from "recharts";
import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import type { EvolucaoMensalItem } from "@/lib/types/relatorio.types";
import { cn } from "@/lib/utils";
import { moeda } from "@/lib/utils/resumoUtils";
import { rotulosDoMes } from "../relatorioUtils";

type EvolucaoFinanceiraProps = {
    meses: EvolucaoMensalItem[];
    className?: string;
};

const config = {
    receitas: { label: "Receitas", color: "var(--color-lima-forte)" },
    despesas: { label: "Despesas", color: "var(--color-coral-forte)" },
} satisfies ChartConfig;

export function EvolucaoFinanceira({ meses, className }: EvolucaoFinanceiraProps) {
    const dados = meses.map((mes) => ({ ...mes, rotulo: rotulosDoMes(mes.mes, mes.ano).curto }));
    return (
        <section aria-labelledby="evolucao-financeira-titulo" className={cn("rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border", className)}>
            <div className="mb-0.5 flex flex-wrap items-center gap-x-3.5 gap-y-1">
                <h2 id="evolucao-financeira-titulo" className="font-titulo text-[17px] font-extrabold tracking-[-0.02em]">Evolução Financeira</h2>
                <ul className="ml-auto flex gap-3.5 text-[11.5px] font-bold text-muted-foreground">
                    <li className="flex items-center gap-1.25"><span aria-hidden className="size-2.5 rounded-[3px] bg-lima-forte" />Receitas</li>
                    <li className="flex items-center gap-1.25"><span aria-hidden className="size-2.5 rounded-[3px] bg-coral-forte" />Despesas</li>
                </ul>
            </div>
            <p className="text-[12.5px] font-semibold text-muted-foreground">
                Receitas vs Despesas nos últimos 6 meses. Passe o mouse num mês para ver os valores.
            </p>
            <ChartContainer config={config} className="mt-2.5 aspect-auto h-38 w-full">
                <BarChart data={dados} barGap={4} barCategoryGap={12} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
                    <XAxis dataKey="rotulo" tickLine={false} axisLine={false} tickMargin={5}
                        tick={{ fontSize: 11, fontWeight: 700 }} />
                    <ChartTooltip cursor={{ fill: "var(--color-background)", radius: 10 }} content={<TooltipEvolucao />} />
                    <Bar dataKey="receitas" fill="var(--color-receitas)" radius={[7, 7, 2, 2]} />
                    <Bar dataKey="despesas" fill="var(--color-despesas)" radius={[7, 7, 2, 2]} />
                </BarChart>
            </ChartContainer>
        </section>
    );
}

type TooltipEvolucaoProps = {
    active?: boolean;
    payload?: readonly { payload?: EvolucaoMensalItem }[];
};

export function TooltipEvolucao({ active, payload }: TooltipEvolucaoProps) {
    const mes = payload?.[0]?.payload;
    if (!active || !mes) return null;
    const linhas = [
        { nome: "Receitas", valor: mes.receitas, cor: "bg-lima-forte" },
        { nome: "Despesas", valor: mes.despesas, cor: "bg-coral-forte" },
    ];
    return (
        <div className="flex w-53.5 flex-col gap-1.25 rounded-[14px] bg-card px-3.25 py-2.75 shadow-[0_12px_30px_rgba(43,54,72,.25)] ring-1 ring-border">
            <b className="font-titulo text-[13px] font-extrabold">{rotulosDoMes(mes.mes, mes.ano).curto}</b>
            {linhas.map(({ nome, valor, cor }) => (
                <span key={nome} className="flex items-center gap-1.5 text-xs font-semibold text-[#55607a]">
                    <i aria-hidden className={cn("size-2.25 shrink-0 rounded-[3px]", cor)} />
                    {nome}
                    <em className="ml-auto font-titulo text-[12.5px] font-extrabold whitespace-nowrap text-foreground not-italic tabular-nums">{moeda(valor)}</em>
                </span>
            ))}
            <span className="mt-px flex items-center gap-1.5 border-t-2 border-dashed border-divisoria pt-1.5 text-xs font-semibold text-[#55607a]">
                Lucro
                <em className="ml-auto font-titulo text-[12.5px] font-extrabold whitespace-nowrap text-foreground not-italic tabular-nums">{moeda(mes.lucro)}</em>
            </span>
        </div>
    );
}
