"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import type { DayButtonProps } from "react-day-picker";
import { ptBR } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import dayjs from "@/lib/config/dayjs.config";
import { cn } from "@/lib/utils";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { MESES } from "@/lib/utils/periodo";

const INICIAIS = ["D", "S", "T", "Q", "Q", "S", "S"];

const ContextoContas = createContext<Map<string, ContaCalendario[]>>(new Map());

const paraData = (data: string) => dayjs(data).toDate();

type MesPequenoProps = {
    referencia: string;
    hoje: string;
    contasPorDia: Map<string, ContaCalendario[]>;
    onSelecionarDia(data: string): void;
};

/** No lugar do painel, na visão Dia: o mês com um ponto nos dias que têm conta, para pular de dia. */
export function MesPequeno({ referencia, hoje, contasPorDia, onSelecionarDia }: MesPequenoProps) {
    return (
        <section aria-label="Mês" className="rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border">
            <h3 className="font-titulo text-xl font-extrabold tracking-[-0.02em]">{MESES[dayjs(referencia).month()]}</h3>
            <p className="text-[12.5px] font-semibold opacity-70">Clique num dia para abrir</p>
            <ContextoContas value={contasPorDia}>
                <Calendar
                    locale={ptBR}
                    month={paraData(referencia)}
                    today={paraData(hoje)}
                    hideNavigation
                    showOutsideDays
                    onDayClick={(dia) => onSelecionarDia(dayjs(dia).format("YYYY-MM-DD"))}
                    modifiers={{ aberto: paraData(referencia) }}
                    formatters={{ formatWeekdayName: (dia) => INICIAIS[dia.getDay()] }}
                    components={{ DayButton: DiaPequeno }}
                    className="mt-2 w-full bg-transparent p-0"
                    classNames={{
                        root: "w-full",
                        months: "flex",
                        month: "flex w-full flex-col",
                        month_caption: "sr-only",
                        month_grid: "w-full table-fixed border-separate border-spacing-0.75",
                        weekdays: "",
                        weekday: "text-[10px] font-bold opacity-35",
                        week: "",
                        day: "p-0",
                        today: "",
                        outside: "opacity-35",
                    }}
                />
            </ContextoContas>
        </section>
    );
}

function DiaPequeno({ day, modifiers, className, children, ...props }: DayButtonProps) {
    const contas = useContext(ContextoContas).get(day.isoDate) ?? [];
    const despesa = contas.some((c) => c.tipo === "despesa");
    const receita = contas.some((c) => c.tipo === "receita");
    const tipos = despesa && receita ? "ambas" : despesa ? "despesa" : receita ? "receita" : undefined;
    const ref = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        if (modifiers.focused) ref.current?.focus();
    }, [modifiers.focused]);

    return (
        <button ref={ref} {...props} data-contas={tipos}
            className={cn(className, "relative grid aspect-square w-full cursor-pointer place-items-center rounded-[10px] text-xs font-bold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring",
                modifiers.today && "ring-[1.5px] ring-foreground ring-inset",
                modifiers.aberto && "bg-foreground text-white")}>
            {children}
            {tipos && (
                <i aria-hidden className={cn("absolute bottom-1 size-1.25 rounded-full",
                    tipos === "ambas" ? "bg-[linear-gradient(90deg,var(--color-coral-forte)_50%,var(--color-lima-forte)_50%)]"
                        : tipos === "receita" ? "bg-lima-forte" : "bg-coral-forte")} />
            )}
        </button>
    );
}
