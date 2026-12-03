"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Folha, botaoFolhaCls } from "@/components/lancamento/Folha";
import { cn } from "@/lib/utils";
import { MESES, type Periodo } from "@/lib/utils/periodo";

type PeriodSheetProps = {
    open: boolean;
    onOpenChange(v: boolean): void;
    periodo: Periodo;
    onAplicar(p: Periodo): void;
};

const foco = "outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring";
const seta = `grid size-9.5 cursor-pointer place-items-center rounded-full bg-background ${foco}`;
const modo = `flex-1 cursor-pointer rounded-full py-2.25 text-[13.5px] font-extrabold ${foco}`;

function useRascunhoPeriodo(periodo: Periodo) {
    const [ano, setAno] = useState(Number(periodo.de.slice(0, 4)));
    const [meses, setMeses] = useState(() => ({
        de: Number(periodo.de.slice(5)),
        ate: periodo.ate.slice(0, 4) === periodo.de.slice(0, 4) ? Number(periodo.ate.slice(5)) : 12,
    }));
    const [varios, setVarios] = useState(periodo.de !== periodo.ate);
    const [escolhendoFinal, setEscolhendoFinal] = useState(false);

    function mudarModo(variosMeses: boolean) {
        if (!variosMeses) setMeses({ de: meses.de, ate: meses.de });
        setVarios(variosMeses);
        setEscolhendoFinal(false);
    }

    function escolherMes(mes: number) {
        if (varios && escolhendoFinal) {
            setMeses({ de: Math.min(meses.de, mes), ate: Math.max(meses.de, mes) });
            setEscolhendoFinal(false);
        } else {
            setMeses({ de: mes, ate: mes });
            setEscolhendoFinal(varios);
        }
    }

    function escolherAnoInteiro() {
        mudarModo(true);
        setMeses({ de: 1, ate: 12 });
    }

    const de = `${ano}-${String(meses.de).padStart(2, "0")}`;
    const ate = `${ano}-${String(meses.ate).padStart(2, "0")}`;

    return {
        ano, setAno, meses, varios, escolhendoFinal, mudarModo, escolherMes, escolherAnoInteiro,
        rascunho: { de, ate },
    };
}

function PeriodSheetContent({ periodo, onAplicar, onOpenChange }: Omit<PeriodSheetProps, "open">) {
    const {
        ano, setAno, meses, varios, escolhendoFinal, mudarModo, escolherMes, escolherAnoInteiro, rascunho,
    } = useRascunhoPeriodo(periodo);

    return (
        <div className="overflow-y-auto p-0.5">
            <div className="mb-1.5 flex rounded-full bg-divisoria p-1">
                <button type="button" aria-pressed={!varios} onClick={() => mudarModo(false)}
                    className={cn(modo, !varios ? "bg-primary text-primary-foreground" : "text-[#55607a]")}
                >
                    Um mês
                </button>
                <button type="button" aria-pressed={varios} onClick={() => mudarModo(true)}
                    className={cn(modo, varios ? "bg-primary text-primary-foreground" : "text-[#55607a]")}
                >
                    Vários meses
                </button>
            </div>
            <div className="mb-3 flex items-center justify-center gap-4.5">
                <button type="button" aria-label="Ano anterior" onClick={() => setAno(ano - 1)} className={seta}>
                    <ChevronLeft aria-hidden className="size-4.5" />
                </button>
                <span aria-live="polite" className="font-titulo text-xl font-extrabold">{ano}</span>
                <button type="button" aria-label="Próximo ano" onClick={() => setAno(ano + 1)} className={seta}>
                    <ChevronRight aria-hidden className="size-4.5" />
                </button>
            </div>
            <div className="grid grid-cols-4 gap-y-1.5">
                {MESES.map((nome, i) => {
                    const mes = i + 1;
                    const inicio = mes === meses.de;
                    const fim = mes === meses.ate;
                    const dentro = mes > meses.de && mes < meses.ate;
                    return (
                        <button key={nome} type="button" aria-pressed={inicio || fim || dentro} onClick={() => escolherMes(mes)}
                            className={cn(foco, "min-h-11 cursor-pointer py-3 text-[14.5px] font-bold",
                                dentro && "bg-lima",
                                (inicio || fim) && "bg-primary text-primary-foreground",
                                inicio && "rounded-l-full", fim && "rounded-r-full")}
                        >
                            {nome.slice(0, 3)}
                        </button>
                    );
                })}
            </div>
            <p role="status" className="mt-3 mb-1 min-h-5 text-center text-[13px] font-semibold text-muted-foreground">
                {varios && (escolhendoFinal ? "Agora toque no último mês" : meses.de === meses.ate
                    ? "Toque no primeiro mês e depois no último"
                    : `${MESES[meses.de - 1].slice(0, 3)} a ${MESES[meses.ate - 1].slice(0, 3)} de ${ano}`)}
            </p>
            <div className="mb-4 flex justify-center">
                <button type="button" aria-pressed={meses.de === 1 && meses.ate === 12} onClick={escolherAnoInteiro}
                    className={cn(foco, "min-h-11 cursor-pointer rounded-full bg-background px-3.5 text-[13.5px] font-bold aria-pressed:bg-primary aria-pressed:text-primary-foreground")}
                >
                    Ano inteiro
                </button>
            </div>
            <div className="flex gap-2.5">
                <button type="button" className={botaoFolhaCls} onClick={() => onOpenChange(false)}>Cancelar</button>
                <button type="button" className={cn(botaoFolhaCls, "flex-[1.4] bg-primary text-primary-foreground")}
                    onClick={() => {
                        onAplicar(rascunho);
                        onOpenChange(false);
                    }}
                >
                    Aplicar
                </button>
            </div>
        </div>
    );
}

export function PeriodSheet({ open, onOpenChange, periodo, onAplicar }: PeriodSheetProps) {
    return (
        <Folha open={open} onOpenChange={onOpenChange} titulo="Período">
            <PeriodSheetContent
                key={`${periodo.de}:${periodo.ate}`}
                periodo={periodo}
                onAplicar={onAplicar}
                onOpenChange={onOpenChange}
            />
        </Folha>
    );
}
