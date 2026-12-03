import { Lightbulb } from "lucide-react";
import { CampoBusca } from "@/components/busca-global/CampoBusca";
import { Button } from "@/components/ui/button";
import type { Periodo } from "@/lib/utils/periodo";
import { SeletorPeriodo } from "./SeletorPeriodo";

type CabecalhoReceitasProps = {
    periodo: Periodo;
    onPeriodoChange(periodo: Periodo): void;
    onNova(): void;
};

export function CabecalhoReceitas({ periodo, onPeriodoChange, onNova }: CabecalhoReceitasProps) {
    return (
        <header className="flex flex-wrap items-center justify-between gap-3.5 px-1.5 pt-0.5">
            <div className="flex flex-wrap items-center gap-3.5">
                <h1 className="font-titulo text-2xl font-extrabold tracking-[-0.02em]">Receitas</h1>
                <SeletorPeriodo periodo={periodo} onChange={onPeriodoChange} />
            </div>
            <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-2.5">
                <CampoBusca />
                <Button type="button" className="h-auto rounded-full bg-pendente px-3.5 py-2.5 text-[13.5px] font-extrabold text-primary hover:bg-pendente">
                    <Lightbulb aria-hidden className="size-4.5" /> Dicas
                </Button>
                <Button type="button" onClick={onNova} className="h-auto cursor-pointer rounded-full px-4.25 py-2.75 text-[13.5px] font-extrabold">
                    + Nova receita
                </Button>
            </div>
        </header>
    );
}
