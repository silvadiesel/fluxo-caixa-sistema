import { ChevronLeft, ChevronRight } from "lucide-react";
import { CampoBusca } from "@/components/busca-global/CampoBusca";
import { cn } from "@/lib/utils";
import type { Visao } from "../calendarioUtils";

const VISOES: [Visao, string][] = [["mes", "Mês"], ["semana", "Semana"], ["dia", "Dia"], ["lista", "Lista"]];

type CalendarioHeaderProps = {
    textoPeriodo: string;
    visao: Visao;
    onVisao(visao: Visao): void;
    onMover(passo: -1 | 1): void;
    onHoje(): void;
};

const foco = "outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function CalendarioHeader({ textoPeriodo, visao, onVisao, onMover, onHoje }: CalendarioHeaderProps) {
    const seta = cn("grid size-7.5 cursor-pointer place-items-center rounded-full text-[#55607a] hover:bg-background", foco);
    return (
        <header className="flex flex-wrap items-center gap-3.5 px-1.5 pt-0.5">
            <h1 className="font-titulo text-2xl font-extrabold tracking-[-0.02em]">Calendário</h1>
            <div className="flex items-center gap-0.5 rounded-full bg-card p-1 ring-1 ring-border">
                <button type="button" aria-label="Período anterior" onClick={() => onMover(-1)} className={seta}>
                    <ChevronLeft aria-hidden className="size-3.75" />
                </button>
                <span aria-live="polite" className="px-2.5 py-1.5 font-titulo text-[15px] font-extrabold whitespace-nowrap">
                    {textoPeriodo}
                </span>
                <button type="button" aria-label="Próximo período" onClick={() => onMover(1)} className={seta}>
                    <ChevronRight aria-hidden className="size-3.75" />
                </button>
            </div>
            <button type="button" onClick={onHoje}
                className={cn("cursor-pointer rounded-full bg-card px-3.5 py-2.25 text-[13px] font-extrabold ring-1 ring-border", foco)}>
                Hoje
            </button>
            <div role="group" aria-label="Visão" className="flex gap-1 rounded-full bg-card p-1 ring-1 ring-border">
                {VISOES.map(([valor, rotulo]) => (
                    <button key={valor} type="button" aria-pressed={visao === valor} onClick={() => onVisao(valor)}
                        className={cn("cursor-pointer rounded-full px-3 py-1.5 text-[12.5px] font-extrabold whitespace-nowrap text-muted-foreground aria-pressed:bg-foreground aria-pressed:text-white", foco)}>
                        {rotulo}
                    </button>
                ))}
            </div>
            <CampoBusca />
        </header>
    );
}
