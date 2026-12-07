"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import type { DayButtonProps } from "react-day-picker";
import { ptBR } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import dayjs from "@/lib/config/dayjs.config";
import { cn } from "@/lib/utils";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { moeda } from "@/lib/utils/resumoUtils";
import { tituloDoDia, totaisDoDia, valorAbreviado } from "../../calendarioUtils";
import { LegendaCores } from "../LegendaCores";

const DIAS_DA_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const ContextoAgenda = createContext<{ hoje: string; contasPorDia: Map<string, ContaCalendario[]> }>({
    hoje: "",
    contasPorDia: new Map(),
});

const paraData = (data: string) => dayjs(data).toDate();

type GradeAgendaProps = {
    referencia: string;
    hoje: string;
    contasPorDia: Map<string, ContaCalendario[]>;
    onAbrirDia(data: string): void;
};

/** O mês da Agenda: o dia inteiro é o botão, com o total a pagar e o a receber dentro. */
export function GradeAgenda({ referencia, hoje, contasPorDia, onAbrirDia }: GradeAgendaProps) {
    return (
        <ContextoAgenda value={{ hoje, contasPorDia }}>
            <Calendar
                locale={ptBR}
                month={paraData(referencia)}
                today={paraData(hoje)}
                hideNavigation
                showOutsideDays
                onDayClick={(dia) => onAbrirDia(dayjs(dia).format("YYYY-MM-DD"))}
                formatters={{ formatWeekdayName: (dia) => DIAS_DA_SEMANA[dia.getDay()] }}
                components={{ DayButton: DiaAgenda }}
                className="w-full bg-transparent p-0"
                classNames={{
                    root: "w-full",
                    months: "flex",
                    month: "flex w-full flex-col",
                    month_caption: "sr-only",
                    month_grid: "w-full table-fixed border-separate border-spacing-0.5",
                    weekdays: "",
                    weekday: "pb-1.5 text-center text-[11.5px] font-extrabold text-[#8a94a6]",
                    week: "",
                    day: "p-0",
                    today: "",
                    outside: "",
                }}
            />
            <LegendaCores curta />
        </ContextoAgenda>
    );
}

const etiqueta = "w-full rounded-md py-0.5 text-center text-[10.5px] font-extrabold tracking-[-0.02em] whitespace-nowrap tabular-nums";

function DiaAgenda({ day, modifiers, className, children, ...props }: DayButtonProps) {
    const { hoje, contasPorDia } = useContext(ContextoAgenda);
    const { despesas, receitas } = totaisDoDia(contasPorDia.get(day.isoDate) ?? [], hoje);
    const ref = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        if (modifiers.focused) ref.current?.focus();
    }, [modifiers.focused]);

    const nome = [
        tituloDoDia(day.isoDate, hoje),
        despesas.quantidade > 0 && `a pagar ${moeda(despesas.valor)}`,
        receitas.quantidade > 0 && `a receber ${moeda(receitas.valor)}`,
    ].filter(Boolean).join(", ");

    return (
        <button ref={ref} {...props} aria-label={nome}
            className={cn(className, "flex h-21 w-full cursor-pointer flex-col items-center gap-1 rounded-xl px-px pt-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring")}>
            <span className={cn("grid size-7 place-items-center rounded-full text-[15px] font-bold tabular-nums",
                modifiers.outside && "text-[#b3bcc9]",
                modifiers.today && "bg-foreground text-white")}>
                {children}
            </span>
            {despesas.quantidade > 0 && (
                <span aria-hidden className={cn(etiqueta, despesas.emAtraso ? "bg-vencida" : "bg-coral")}>
                    {valorAbreviado(despesas.valor)}
                </span>
            )}
            {receitas.quantidade > 0 && (
                <span aria-hidden className={cn(etiqueta, receitas.emAtraso ? "bg-atrasada" : "bg-lima")}>
                    {valorAbreviado(receitas.valor)}
                </span>
            )}
        </button>
    );
}
