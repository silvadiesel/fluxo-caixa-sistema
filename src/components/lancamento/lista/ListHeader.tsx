import { Lightbulb } from "lucide-react";
import { CampoBusca } from "@/components/busca-global/CampoBusca";
import { Button } from "@/components/ui/button";
import type { DicasTela } from "@/lib/hooks/lancamento/useDicas";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { cn } from "@/lib/utils";
import type { Periodo } from "@/lib/utils/periodo";
import { DicasPopover } from "./DicasPopover";
import { PeriodPicker } from "./PeriodPicker";

type ListHeaderProps = {
    titulo: string;
    tipo: TipoLancamento;
    classeDicas: string;
    dicas: DicasTela;
    periodo: Periodo;
    rotuloNovo: string;
    onPeriodoChange(periodo: Periodo): void;
    onNova(): void;
};

export function ListHeader({ titulo, tipo, classeDicas, dicas, periodo, onPeriodoChange, rotuloNovo, onNova }: ListHeaderProps) {
    const quantidade = dicas.lista?.length ?? 0;
    return (
        <header className="flex flex-wrap items-center justify-between gap-3.5 px-1.5 pt-0.5">
            <div className="flex flex-wrap items-center gap-3.5">
                <h1 className="font-titulo text-2xl font-extrabold tracking-[-0.02em]">{titulo}</h1>
                <PeriodPicker periodo={periodo} onChange={onPeriodoChange} />
            </div>
            <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-2.5">
                <CampoBusca />
                <DicasPopover tipo={tipo} dicas={dicas}>
                    <Button type="button" aria-label={quantidade ? `Dicas, ${quantidade}` : "Dicas"}
                        className={cn("h-auto cursor-pointer rounded-full px-3.5 py-2.5 text-[13.5px] font-extrabold", classeDicas)}>
                        <Lightbulb aria-hidden className="size-4.5" /> Dicas
                        {quantidade > 0 && (
                            <span className="rounded-full bg-primary px-1.75 py-0.5 text-[11px] text-primary-foreground tabular-nums">{quantidade}</span>
                        )}
                    </Button>
                </DicasPopover>
                <Button type="button" onClick={onNova} className="h-auto cursor-pointer rounded-full px-4.25 py-2.75 text-[13.5px] font-extrabold">
                    {rotuloNovo}
                </Button>
            </div>
        </header>
    );
}
