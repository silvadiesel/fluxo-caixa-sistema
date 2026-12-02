"use client";

import { ptBR } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import dayjs from "@/lib/config/dayjs.config";
import { Folha, botaoFolhaCls } from "./Folha";

type FolhaDataProps = {
    titulo: string;
    value: string;
    onChange(v: string): void;
    open: boolean;
    onOpenChange(v: boolean): void;
};

const botaoMesCls =
    "absolute top-0 grid size-[38px] cursor-pointer place-items-center rounded-full bg-background outline-none focus-visible:ring-2 focus-visible:ring-ring aria-disabled:opacity-50";

export function FolhaData({ titulo, value, onChange, open, onOpenChange }: FolhaDataProps) {
    const selecionada = value ? dayjs(value).toDate() : undefined;
    const escolher = (ymd: string) => {
        onChange(ymd);
        onOpenChange(false);
    };

    return (
        <Folha open={open} onOpenChange={onOpenChange} titulo={titulo}>
            <Calendar
                mode="single"
                locale={ptBR}
                formatters={{ formatWeekdayName: (dia) => dia.toLocaleDateString("pt-BR", { weekday: "narrow" }) }}
                selected={selecionada}
                defaultMonth={selecionada}
                onSelect={(dia) => dia && escolher(dayjs(dia).format("YYYY-MM-DD"))}
                className="w-full bg-transparent p-0 [--cell-size:--spacing(9.5)] [&_button[data-day]]:mx-auto [&_button[data-day]]:w-(--cell-size) [&_button[data-day]]:rounded-full [&_button[data-day]]:text-[14.5px] [&_button[data-day]]:font-bold"
                classNames={{
                    root: "w-full",
                    nav: "absolute inset-x-0 top-0 h-[38px]",
                    button_previous: `${botaoMesCls} left-0`,
                    button_next: `${botaoMesCls} right-0`,
                    month_caption: "flex h-[38px] items-center justify-center",
                    caption_label: "font-titulo text-xl font-extrabold capitalize",
                    weekday: "flex-1 pb-1 text-[11px] font-extrabold uppercase text-[#8a94a6] select-none",
                    day: "group/day relative h-[42px] w-full p-0 text-center select-none",
                    today: "[&>button]:shadow-[inset_0_0_0_2px_#2b3648] [&>button[data-selected-single=true]]:shadow-none",
                }}
            />
            <div className="mt-3.5 flex shrink-0 gap-2.5">
                <button type="button" onClick={() => onOpenChange(false)} className={botaoFolhaCls}>
                    Cancelar
                </button>
                <button
                    type="button"
                    onClick={() => escolher(dayjs().format("YYYY-MM-DD"))}
                    className={botaoFolhaCls}
                >
                    Hoje
                </button>
            </div>
        </Folha>
    );
}
