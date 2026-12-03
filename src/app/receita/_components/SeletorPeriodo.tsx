"use client";

import { useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { ehUmMes, MESES, mesVizinho, tituloPeriodo, type Periodo } from "@/lib/utils/periodo";

type SeletorPeriodoProps = {
    periodo: Periodo;
    onChange(p: Periodo): void;
};

const foco = "outline-none focus-visible:ring-2 focus-visible:ring-ring";
const seta = `grid shrink-0 cursor-pointer place-items-center rounded-full hover:bg-background ${foco}`;
const opcao = `flex-1 cursor-pointer rounded-xl py-2.25 text-[12.5px] font-extrabold ring-[1.5px] ring-border ring-inset hover:bg-background ${foco}`;

function useSeletorPeriodo({ periodo, onChange }: SeletorPeriodoProps) {
    const [aberto, setAberto] = useState(false);
    const [ano, setAno] = useState(Number(periodo.de.slice(0, 4)));
    const [modoIntervalo, setModoIntervalo] = useState(false);
    const [inicio, setInicio] = useState<string | null>(null);

    function mudarAberto(open: boolean) {
        if (open) {
            setAno(Number(periodo.de.slice(0, 4)));
            setModoIntervalo(false);
            setInicio(null);
        }
        setAberto(open);
    }

    function aplicar(p: Periodo) {
        onChange(p);
        setAberto(false);
    }

    function escolherMes(mes: string) {
        if (!modoIntervalo) aplicar({ de: mes, ate: mes });
        else if (!inicio) setInicio(mes);
        else aplicar(inicio <= mes ? { de: inicio, ate: mes } : { de: mes, ate: inicio });
    }

    function alternarModo() {
        setModoIntervalo(!modoIntervalo);
        setInicio(null);
    }

    return {
        aberto, mudarAberto, ano, setAno, modoIntervalo, inicio,
        selecao: inicio ? { de: inicio, ate: inicio } : periodo,
        escolherMes, alternarModo,
        escolherAno: () => aplicar({ de: `${ano}-01`, ate: `${ano}-12` }),
    };
}

export function SeletorPeriodo({ periodo, onChange }: SeletorPeriodoProps) {
    const {
        aberto, mudarAberto, ano, setAno, modoIntervalo, inicio,
        selecao, escolherMes, alternarModo, escolherAno,
    } = useSeletorPeriodo({ periodo, onChange });

    return (
        <Popover open={aberto} onOpenChange={mudarAberto}>
            <PopoverAnchor asChild>
                <div className="inline-flex items-center gap-0.5 rounded-full bg-card p-1 ring-1 ring-border">
                    <button type="button" aria-label="Mês anterior" disabled={!ehUmMes(periodo)}
                        onClick={() => onChange(mesVizinho(periodo, -1))}
                        className={cn(seta, "size-7.5 disabled:cursor-default disabled:opacity-40")}
                    >
                        <ChevronLeft aria-hidden className="size-4" />
                    </button>
                    <PopoverTrigger asChild>
                        <button type="button" className={cn(foco, "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 font-titulo text-[15px] font-extrabold whitespace-nowrap")}>
                            {tituloPeriodo(periodo)} <ChevronDown aria-hidden className="size-3.5" />
                        </button>
                    </PopoverTrigger>
                    <button type="button" aria-label="Próximo mês" disabled={!ehUmMes(periodo)}
                        onClick={() => onChange(mesVizinho(periodo, 1))}
                        className={cn(seta, "size-7.5 disabled:cursor-default disabled:opacity-40")}
                    >
                        <ChevronRight aria-hidden className="size-4" />
                    </button>
                </div>
            </PopoverAnchor>

            <PopoverContent aria-label="Período" align="start" sideOffset={6}
                className="w-73 rounded-2xl border-0 bg-card p-3.5 shadow-[0_14px_34px_rgba(43,54,72,0.25),0_0_0_1px_#dbe2ea]"
            >
                <div className="mb-2.5 flex items-center justify-between">
                    <button type="button" aria-label="Ano anterior" onClick={() => setAno(ano - 1)} className={cn(seta, "size-8 bg-background")}>
                        <ChevronLeft aria-hidden className="size-4" />
                    </button>
                    <span aria-live="polite" className="font-titulo text-xl font-extrabold">{ano}</span>
                    <button type="button" aria-label="Próximo ano" onClick={() => setAno(ano + 1)} className={cn(seta, "size-8 bg-background")}>
                        <ChevronRight aria-hidden className="size-4" />
                    </button>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                    {MESES.map((nome, i) => {
                        const mes = `${ano}-${String(i + 1).padStart(2, "0")}`;
                        const ponta = mes === selecao.de || mes === selecao.ate;
                        const dentro = mes > selecao.de && mes < selecao.ate;
                        return (
                            <button key={nome} type="button" aria-pressed={ponta || dentro} onClick={() => escolherMes(mes)}
                                className={cn(foco, "cursor-pointer rounded-xl bg-background py-2.5 text-[13.5px] font-bold hover:ring-2 hover:ring-lima-forte hover:ring-inset",
                                    dentro && "bg-[#ecfbcf]", ponta && "bg-lima font-extrabold")}
                            >
                                {nome.slice(0, 3)}
                            </button>
                        );
                    })}
                </div>
                <div className="mt-2.5 flex gap-1.5 border-t-2 border-dashed border-divisoria pt-2.5">
                    <button type="button" onClick={escolherAno} className={opcao}>Ano inteiro</button>
                    <button type="button" aria-pressed={modoIntervalo} onClick={alternarModo}
                        className={cn(opcao, modoIntervalo && "bg-primary text-primary-foreground ring-0 hover:bg-primary")}
                    >
                        Selecionar período
                    </button>
                </div>
                {modoIntervalo && (
                    <p role="status" className="mt-2 text-center text-xs font-semibold text-muted-foreground">
                        {inicio ? "Agora clique no mês final" : "Clique no mês inicial e depois no final"}
                    </p>
                )}
            </PopoverContent>
        </Popover>
    );
}
