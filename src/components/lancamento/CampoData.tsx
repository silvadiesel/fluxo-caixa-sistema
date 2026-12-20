"use client";

import { useState } from "react";
import { CalendarIcon } from "lucide-react";
import { ptBR } from "react-day-picker/locale";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import dayjs from "@/lib/config/dayjs.config";
import { cn } from "@/lib/utils";

type CampoDataProps = {
    value: string;
    onChange(v: string): void;
    rotulo: string;
    id?: string;
    className?: string;
    /** Último dia que dá para escolher (YYYY-MM-DD). */
    ate?: string;
};

export function CampoData({ value, onChange, rotulo, id, className, ate }: CampoDataProps) {
    const [aberto, setAberto] = useState(false);
    const selecionada = value ? dayjs(value).toDate() : undefined;

    return (
        <Popover open={aberto} onOpenChange={setAberto}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    id={id}
                    aria-label={rotulo}
                    className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-2 rounded-[14px] bg-background px-3.5 py-3 text-left text-[14.5px] leading-[1.2] font-semibold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        className,
                    )}
                >
                    <span className="whitespace-nowrap">
                        {selecionada ? dayjs(value).format("DD/MM/YYYY") : "Selecione a data"}
                    </span>
                    <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
                </button>
            </PopoverTrigger>
            <PopoverContent
                align="start"
                className="w-auto rounded-2xl border-0 bg-card p-2 shadow-[0_14px_34px_rgba(43,54,72,0.25),0_0_0_1px_#dbe2ea]"
            >
                <Calendar
                    mode="single"
                    locale={ptBR}
                    selected={selecionada}
                    defaultMonth={selecionada}
                    disabled={ate ? { after: dayjs(ate).toDate() } : undefined}
                    onSelect={(dia) => {
                        if (!dia) return;
                        onChange(dayjs(dia).format("YYYY-MM-DD"));
                        setAberto(false);
                    }}
                    autoFocus
                    className="[--cell-size:--spacing(9)]"
                    classNames={{
                        caption_label: "font-titulo text-[15px] font-extrabold capitalize",
                        weekday:
                            "flex-1 text-[11px] font-extrabold uppercase text-muted-foreground select-none",
                        today: "rounded-[9px] bg-lima font-extrabold",
                    }}
                />
            </PopoverContent>
        </Popover>
    );
}
