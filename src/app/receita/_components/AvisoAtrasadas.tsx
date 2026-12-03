import { Button } from "@/components/ui/button";
import type { ResumoReceitas } from "@/lib/types/receitaLista.types";
import { moeda } from "@/lib/utils/resumoUtils";
import { textoAtrasadas } from "../utils";

type AvisoAtrasadasProps = {
    atrasadas: ResumoReceitas["atrasadas"];
    onVerAtrasadas(): void;
};

export function AvisoAtrasadas({ atrasadas, onVerAtrasadas }: AvisoAtrasadasProps) {
    if (!atrasadas.quantidade) return null;

    return (
        <aside aria-label="Receitas atrasadas" className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-bloco bg-pendente py-2.5 pr-3 pl-5 text-[13.5px] font-bold sm:rounded-full">
            <span aria-hidden className="grid size-6.5 shrink-0 place-items-center rounded-full bg-primary font-titulo text-sm font-extrabold text-pendente">!</span>
            <p className="min-w-0 flex-1">
                {textoAtrasadas(atrasadas)}<span className="font-titulo font-extrabold whitespace-nowrap tabular-nums"> · {moeda(atrasadas.valor)}</span>
            </p>
            <Button type="button" size="sm" onClick={onVerAtrasadas} className="ml-auto cursor-pointer rounded-full px-3.5 text-[12.5px] font-extrabold">
                Ver atrasadas
            </Button>
        </aside>
    );
}
