"use client";

import { createContext, useContext, useEffect, useRef, type CSSProperties } from "react";
import type { DayButtonProps } from "react-day-picker";
import { ptBR } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import dayjs from "@/lib/config/dayjs.config";
import { cn } from "@/lib/utils";
import { moeda } from "@/lib/utils/resumoUtils";
import { diaCalendario, tituloDoDia, valorAbreviado, type DiaCalendario } from "../../calendarioUtils";
import { LegendaCores } from "../LegendaCores";

const DIAS_DA_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const ContextoAgenda = createContext<{ hoje: string; diaDe(data: string): DiaCalendario }>({
    hoje: "",
    diaDe: diaCalendario,
});

const paraData = (data: string) => dayjs(data).toDate();

type GradeAgendaProps = {
    referencia: string;
    hoje: string;
    diaDe(data: string): DiaCalendario;
    onAbrirDia(data: string): void;
};

/** Semanas da grade do mês: 4 a 6, conforme o dia da semana do dia 1. */
const semanasDoMes = (referencia: string) => {
    const primeiro = dayjs(referencia).startOf("month");
    return Math.ceil((primeiro.day() + primeiro.daysInMonth()) / 7);
};

/** O mês da Agenda: o dia inteiro é o botão, com o total a pagar e o a receber dentro. */
export function GradeAgenda({ referencia, hoje, diaDe, onAbrirDia }: GradeAgendaProps) {
    return (
        <ContextoAgenda value={{ hoje, diaDe }}>
            <Calendar
                locale={ptBR}
                month={paraData(referencia)}
                today={paraData(hoje)}
                hideNavigation
                showOutsideDays
                onDayClick={(dia) => onAbrirDia(dayjs(dia).format("YYYY-MM-DD"))}
                style={{ "--semanas": semanasDoMes(referencia) } as CSSProperties}
                formatters={{ formatWeekdayName: (dia) => DIAS_DA_SEMANA[dia.getDay()] }}
                components={{ DayButton: DiaAgenda }}
                className="w-full bg-transparent p-0"
                classNames={{
                    root: "w-full",
                    months: "flex",
                    month: "flex w-full flex-col",
                    month_caption: "sr-only",
                    month_grid: "w-full table-fixed border-separate border-spacing-1",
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

// No tablet (640 a 1023px) as semanas dividem a altura que sobra na tela; 412px é o resto da Agenda (título, mês,
// totais, cabeçalho e legenda da grade, e o respiro da área que rola com a ilha). A altura do celular é o mínimo.
const altura = "h-21 sm:h-[max(--spacing(21),calc((var(--altura-tela)-412px)/var(--semanas)))]";

const etiqueta = "w-full rounded-md py-0.5 text-center text-[10.5px] font-extrabold tracking-[-0.02em] whitespace-nowrap tabular-nums";

function DiaAgenda({ day, modifiers, className, children, ...props }: DayButtonProps) {
    const { hoje, diaDe } = useContext(ContextoAgenda);
    const { despesas, receitas } = diaDe(day.isoDate).totais;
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
            className={cn(className, altura, "flex w-full cursor-pointer flex-col items-center gap-1 rounded-xl bg-background px-px pt-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring")}>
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
