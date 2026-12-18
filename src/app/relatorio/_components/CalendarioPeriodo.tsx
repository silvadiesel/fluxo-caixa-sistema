"use client";

import { ptBR } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import dayjs from "@/lib/config/dayjs.config";
import { cn } from "@/lib/utils";
import { formatDateBR } from "@/lib/utils/dateUtils";
import type { useCalendarioPeriodo } from "../useCalendarioPeriodo";

type Selecao = ReturnType<typeof useCalendarioPeriodo>;

const paraData = (data: string) => dayjs(data).toDate();

/** Os dois campos de leitura do topo; o que está sendo escolhido ganha contorno lima. */
export function CamposDoPeriodo({ selecao }: { selecao: Selecao }) {
    const { inicial, final } = selecao;
    const campos = [
        { rotulo: "Data inicial", valor: inicial, ativo: !inicial || !!final },
        { rotulo: "Data final", valor: final, ativo: !!inicial && !final },
    ];
    return (
        <div className="mb-3.5 flex gap-2.5">
            {campos.map(({ rotulo, valor, ativo }) => (
                <div key={rotulo} className={cn("flex-1 rounded-[14px] bg-background px-3.5 py-2.5 text-[11px] font-extrabold tracking-[0.07em] text-muted-foreground uppercase",
                    ativo && "ring-2 ring-lima-forte ring-inset")}>
                    {rotulo}
                    <b className="mt-0.5 block font-titulo text-[17px] tracking-[-0.01em] text-foreground normal-case tabular-nums">
                        {valor ? formatDateBR(valor) : "—"}
                    </b>
                </div>
            ))}
        </div>
    );
}

/** Resumo do rodapé: o que falta escolher ou quantos dias estão marcados. */
export function textoDoPeriodo(selecao: Selecao, verbo: "Clique" | "Toque"): string {
    if (selecao.dias !== null) return selecao.dias === 1 ? "1 dia selecionado" : `${selecao.dias} dias selecionados`;
    return selecao.texto === "inicial" ? `${verbo} na data inicial` : `Agora ${verbo.toLowerCase()} na data final`;
}

/**
 * O `Calendar` só desenha: a regra de clique é a do `useCalendarioPeriodo`, então a seleção entra como
 * modificadores (o react-day-picker 10 pede `onSelect` junto de `selected`).
 */
export function GradeDoPeriodo({ selecao, hoje, meses }: { selecao: Selecao; hoje: string; meses: 1 | 2 }) {
    const { inicial, final, mesVisivel, clicar, mudarMes } = selecao;
    const visivel = paraData(`${mesVisivel}-01`);
    const inicio = inicial ? paraData(inicial) : undefined;
    const fim = final ? paraData(final) : undefined;

    return (
        <Calendar
            locale={ptBR}
            numberOfMonths={meses}
            showOutsideDays={false}
            month={visivel}
            onMonthChange={(mes) => mudarMes(dayjs(mes).format("YYYY-MM"))}
            onDayClick={(dia) => clicar(dayjs(dia).format("YYYY-MM-DD"))}
            modifiers={{
                ponta: [inicio, fim].filter((dia): dia is Date => dia !== undefined),
                // Com as duas datas diferentes, a faixa clara liga as pontas pelo meio da célula.
                abreFaixa: inicio && fim && inicial !== final ? inicio : false,
                fechaFaixa: inicio && fim && inicial !== final ? fim : false,
                meio: inicio && fim ? { after: inicio, before: fim } : false,
                hoje: paraData(hoje),
            }}
            modifiersClassNames={{
                ponta: "[&>button]:bg-primary! [&>button]:text-primary-foreground!",
                abreFaixa: "bg-[linear-gradient(90deg,transparent_50%,#ecfbcf_50%)]",
                fechaFaixa: "bg-[linear-gradient(90deg,#ecfbcf_50%,transparent_50%)]",
                meio: "bg-[#ecfbcf]",
                hoje: "[&>button]:ring-[1.5px] [&>button]:ring-primary [&>button]:ring-inset",
            }}
            className="w-full bg-transparent p-0 [--cell-size:--spacing(9)]"
            classNames={{
                root: "w-full",
                months: "relative flex gap-6.5",
                month: "flex w-full flex-col gap-1.5",
                nav: "absolute inset-x-0 top-0 flex items-center justify-between",
                button_previous: "grid size-8 cursor-pointer place-items-center rounded-full bg-background",
                button_next: "grid size-8 cursor-pointer place-items-center rounded-full bg-background",
                month_caption: "flex h-8 items-center justify-center",
                caption_label: "font-titulo text-[15px] font-extrabold capitalize",
                weekdays: "flex",
                weekday: "flex-1 py-1 text-[10.5px] font-extrabold text-muted-foreground uppercase",
                week: "mt-0.75 flex w-full",
                day: "relative h-9 flex-1 p-0 text-center",
                day_button: "mx-auto size-9 min-w-0 rounded-full text-[13px] font-bold hover:bg-transparent hover:ring-2 hover:ring-lima-forte hover:ring-inset",
                today: "",
            }}
        />
    );
}
