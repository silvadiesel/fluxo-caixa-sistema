"use client";

import { ptBR } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import dayjs from "@/lib/config/dayjs.config";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { ContaNaTela, DiaCalendario } from "../calendarioUtils";
import { CelulaDia, ContextoMes, NumeroDia } from "./CelulaDia";
import { LegendaCores } from "./LegendaCores";

const DIAS_DA_SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

const paraData = (data: string) => dayjs(data).toDate();

type VisaoMesProps = {
    referencia: string;
    hoje: string;
    diaDe(data: string): DiaCalendario;
    onSelecionarDia(data: string): void;
    onAbrirConta(conta: ContaNaTela): void;
    onAbrirLista(lista: { data: string; tipo: TipoLancamento }): void;
};

export function VisaoMes({ referencia, hoje, diaDe, onSelecionarDia, onAbrirConta, onAbrirLista }: VisaoMesProps) {
    return (
        <ContextoMes value={{ diaDe, onAbrirConta, onAbrirLista }}>
            <Calendar
                locale={ptBR}
                month={paraData(referencia)}
                today={paraData(hoje)}
                hideNavigation
                showOutsideDays
                onDayClick={(dia) => onSelecionarDia(dayjs(dia).format("YYYY-MM-DD"))}
                modifiers={{ selecionado: paraData(referencia) }}
                formatters={{ formatWeekdayName: (dia) => DIAS_DA_SEMANA[dia.getDay()] }}
                components={{ Day: CelulaDia, DayButton: NumeroDia }}
                className="w-full bg-transparent p-0 xl:min-h-0 xl:flex-1"
                classNames={{
                    root: "w-full xl:flex xl:flex-col",
                    months: "flex xl:flex-1",
                    month: "flex w-full flex-col",
                    month_caption: "sr-only",
                    month_grid: "-my-1.5 w-full table-fixed border-separate border-spacing-1.5 xl:flex-1",
                    weekdays: "",
                    weekday: "px-1 pb-0.5 text-left text-[11px] font-extrabold tracking-[0.07em] text-muted-foreground uppercase",
                    week: "",
                    day: "",
                    today: "",
                    outside: "",
                }}
            />
            <LegendaCores />
        </ContextoMes>
    );
}
