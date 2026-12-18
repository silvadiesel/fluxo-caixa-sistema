"use client";

import { createContext, useContext, useEffect, useRef, type MouseEvent } from "react";
import { Check } from "lucide-react";
import type { DayButtonProps, DayProps } from "react-day-picker";
import { cn } from "@/lib/utils";
import { plural } from "@/lib/utils/resumoUtils";
import { CORES, etiquetasDoDia, valorCurto, type ContaNaTela, type DiaCalendario, type Situacao, type TipoDaLista } from "../calendarioUtils";

type ContextoMes = {
    diaDe(data: string): DiaCalendario;
    onAbrirConta(conta: ContaNaTela): void;
    onAbrirLista(lista: { data: string; tipo: TipoDaLista }): void;
};

// O react-day-picker monta a célula; as contas e os cliques chegam por aqui.
export const ContextoMes = createContext<ContextoMes | null>(null);

function useContextoMes() {
    const contexto = useContext(ContextoMes);
    if (!contexto) throw new Error("CelulaDia must be used inside VisaoMes");
    return contexto;
}

const etiqueta = "block w-full cursor-pointer truncate rounded-[7px] px-1.75 py-0.75 text-left text-[11px] font-bold hover:brightness-[.96]";

const NOMES: Record<TipoDaLista, readonly [string, string]> = {
    despesa: ["despesa", "despesas"],
    receita: ["receita", "receitas"],
    pagas: ["paga", "pagas"],
    recebidas: ["recebida", "recebidas"],
};

function Etiqueta({ situacao: s, titulo, valor, texto, onClick }: {
    situacao: Situacao; titulo?: string; valor?: number; texto: string; onClick(): void;
}) {
    const pago = s === "paga" || s === "recebida";
    return (
        <button type="button" title={titulo} data-situacao={s} onClick={onClick} className={cn(etiqueta, CORES[s].etiqueta)}>
            {pago && <Check aria-hidden className="mr-0.75 inline size-3 stroke-3 align-[-2px]" />}
            {/* A conta paga diz o status ao leitor de tela; o resumo ("3 pagas") já diz. */}
            {pago && valor !== undefined && <><span className="sr-only">{s}</span>{" "}</>}
            {valor !== undefined && <><b className="font-titulo font-extrabold tabular-nums">{valorCurto(valor)}</b> </>}
            {texto}
        </button>
    );
}

/** O `Day` do `Calendar`: o número (botão do react-day-picker) e, ao lado, as etiquetas das contas. */
export function CelulaDia({ day, modifiers, children, className, ...props }: DayProps) {
    const { diaDe, onAbrirConta, onAbrirLista } = useContextoMes();
    const data = day.isoDate;
    const etiquetas = etiquetasDoDia(diaDe(data).contas);

    // Clicar em qualquer ponto livre da célula vale como clicar no número; as etiquetas têm o próprio clique.
    function selecionarPelaCelula(e: MouseEvent<HTMLTableCellElement>) {
        if ((e.target as HTMLElement).closest("button")) return;
        e.currentTarget.querySelector<HTMLButtonElement>("[data-day-button]")?.click();
    }

    return (
        <td {...props} onClick={selecionarPelaCelula} className={cn(className, "h-24.5 cursor-pointer rounded-[14px] bg-background px-2 py-1.75 align-top xl:h-21",
            modifiers.outside && "opacity-45", modifiers.selecionado && "ring-[2.5px] ring-foreground ring-inset")}>
            {/* 98px da célula menos o padding: a altura não muda com ou sem contas. De 1280px para cima as semanas
                dividem a altura do calendário, e a célula de tabela usa o `h-21` como mínimo. */}
            <div className="flex h-21 min-w-0 flex-col gap-0.75 overflow-hidden xl:h-auto">
                {children}
                {etiquetas.map((e) => {
                    if (e.tipo === "conta") {
                        const { conta } = e;
                        return (
                            <Etiqueta key={`${conta.tipo}-${conta.id}`} situacao={conta.situacao} titulo={conta.descricao}
                                valor={conta.valor} texto={conta.descricao} onClick={() => onAbrirConta(conta)} />
                        );
                    }
                    const pago = e.grupo === "pagas" || e.grupo === "recebidas";
                    const texto = plural(e.quantidade, ...NOMES[e.grupo]);
                    // O resumo das pagas e recebidas mostra só a quantidade: o valor delas não é o que falta.
                    return (
                        <Etiqueta key={e.grupo} situacao={e.situacao} titulo={texto} valor={pago ? undefined : e.valor}
                            texto={texto} onClick={() => onAbrirLista({ data, tipo: e.grupo })} />
                    );
                })}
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
