"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Folha } from "@/components/lancamento/Folha";
import { useLancamento } from "@/lib/hooks/useLancamento";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { cn } from "@/lib/utils";

const opcoes = [
    {
        tipo: "despesa",
        nome: "Nova despesa",
        detalhe: "Uma conta paga ou a pagar",
        icone: ArrowDownRight,
        fundo: "bg-coral",
        selo: "bg-coral-forte",
    },
    {
        tipo: "receita",
        nome: "Nova receita",
        detalhe: "Um valor recebido ou a receber",
        icone: ArrowUpRight,
        fundo: "bg-lima",
        selo: "bg-lima-forte",
    },
] as const;

type FolhaNovoLancamentoProps = {
    open: boolean;
    onOpenChange(v: boolean): void;
    /** Data que o formulário já abre preenchida ("+ Lançar neste dia" da Agenda). */
    dataInicial?: string;
};

export function FolhaNovoLancamento({ open, onOpenChange, dataInicial }: FolhaNovoLancamentoProps) {
    const { abrirNovo } = useLancamento();

    function escolher(tipo: TipoLancamento) {
        onOpenChange(false);
        abrirNovo(tipo, dataInicial);
    }

    return (
        <Folha open={open} onOpenChange={onOpenChange} titulo="O que você quer lançar?">
            <div className="flex flex-col gap-2">
                {opcoes.map(({ tipo, nome, detalhe, icone: Icone, fundo, selo }) => (
                    <button
                        key={tipo}
                        type="button"
                        onClick={() => escolher(tipo)}
                        className={cn(
                            "flex cursor-pointer items-center gap-3 rounded-[20px] p-3.5 text-left text-[15.5px] leading-[1.2] font-extrabold outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            fundo,
                        )}
                    >
                        <span
                            aria-hidden
                            className={cn("grid size-9 shrink-0 place-items-center rounded-xl", selo)}
                        >
                            <Icone className="size-4.5" />
                        </span>
                        <span>
                            {nome}
                            <small className="block text-[12.5px] font-semibold text-[#55607a]">
                                {detalhe}
                            </small>
                        </span>
                    </button>
                ))}
            </div>
        </Folha>
    );
}
