"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import type { DayButtonProps, DayProps } from "react-day-picker";
import { cn } from "@/lib/utils";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { plural } from "@/lib/utils/resumoUtils";
import { CORES, situacao, totaisDoDia, valorCurto, type Situacao } from "../calendarioUtils";

type ContextoMes = {
    hoje: string;
    contasPorDia: Map<string, ContaCalendario[]>;
    onSelecionarDia(data: string): void;
    onAbrirConta(conta: ContaCalendario): void;
};

// O react-day-picker monta a célula; as contas e os cliques chegam por aqui.
export const ContextoMes = createContext<ContextoMes | null>(null);

function useContextoMes() {
    const contexto = useContext(ContextoMes);
    if (!contexto) throw new Error("CelulaDia must be used inside VisaoMes");
    return contexto;
}

const etiqueta = "block w-full cursor-pointer truncate rounded-[7px] px-1.75 py-0.75 text-left text-[11px] font-bold hover:brightness-[.96]";

function Etiqueta({ situacao: s, titulo, valor, texto, onClick }: {
    situacao: Situacao; titulo?: string; valor: number; texto: string; onClick(): void;
}) {
    return (
        <button type="button" title={titulo} data-situacao={s} onClick={onClick} className={cn(etiqueta, CORES[s].etiqueta)}>
            <b className="font-titulo font-extrabold tabular-nums">{valorCurto(valor)}</b> {texto}
        </button>
    );
}

/** O `Day` do `Calendar`: o número (botão do react-day-picker) e, ao lado, as etiquetas das contas. */
export function CelulaDia({ day, modifiers, children, className, ...props }: DayProps) {
    const { hoje, contasPorDia, onSelecionarDia, onAbrirConta } = useContextoMes();
    const data = day.isoDate;
    const contas = contasPorDia.get(data) ?? [];
    const totais = totaisDoDia(contas, hoje);

    return (
        <td {...props} className={cn(className, "h-24.5 rounded-[14px] bg-background px-2 py-1.75 align-top xl:h-21",
            modifiers.outside && "opacity-45", modifiers.selecionado && "ring-[2.5px] ring-foreground ring-inset")}>
            {/* 98px da célula menos o padding: a altura não muda com ou sem contas. De 1280px para cima as semanas
                dividem a altura do calendário, e a célula de tabela usa o `h-21` como mínimo. */}
            <div className="flex h-21 min-w-0 flex-col gap-0.75 overflow-hidden xl:h-auto">
                {children}
                {contas.length <= 2
                    ? contas.map((conta) => (
                        <Etiqueta key={`${conta.tipo}-${conta.id}`} situacao={situacao(conta, hoje)} titulo={conta.descricao}
                            valor={conta.valor} texto={conta.descricao} onClick={() => onAbrirConta(conta)} />
                    ))
                    : (
                        <>
                            {totais.despesas.quantidade > 0 && (
                                <Etiqueta situacao={totais.despesas.emAtraso ? "vencida" : "aPagar"} valor={totais.aPagar}
                                    texto={plural(totais.despesas.quantidade, "despesa", "despesas")} onClick={() => onSelecionarDia(data)} />
                            )}
                            {totais.receitas.quantidade > 0 && (
                                <Etiqueta situacao={totais.receitas.emAtraso ? "atrasada" : "aReceber"} valor={totais.aReceber}
                                    texto={plural(totais.receitas.quantidade, "receita", "receitas")} onClick={() => onSelecionarDia(data)} />
                            )}
                        </>
                    )}
            </div>
        </td>
    );
}

/** O número do dia: seleciona o dia e segue a navegação por teclado do react-day-picker. */
export function NumeroDia({ day, modifiers, className, ...props }: DayButtonProps) {
    const ref = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        if (modifiers.focused) ref.current?.focus();
    }, [modifiers.focused]);

    return (
        <button ref={ref} {...props} data-day-button={day.isoDate}
            className={cn(className, "-ml-0.5 cursor-pointer self-start rounded-full px-0.5 font-titulo text-sm font-extrabold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring",
                modifiers.today && "bg-foreground px-2 text-white")} />
    );
}
