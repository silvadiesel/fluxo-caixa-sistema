import { cn } from "@/lib/utils";
import { CORES, type Situacao } from "../calendarioUtils";

const ITENS: [Situacao, string][] = [
    ["aPagar", "despesa a pagar"],
    ["aReceber", "receita a receber"],
    ["vencida", "despesa vencida"],
    ["atrasada", "receita atrasada"],
];

export function LegendaCores() {
    return (
        <ul aria-label="Legenda" className="mx-1 mt-3 flex flex-wrap gap-4 text-[11.5px] font-bold text-muted-foreground">
            {ITENS.map(([situacao, texto]) => (
                <li key={situacao} className="flex items-center gap-1.5">
                    <i aria-hidden className={cn("size-3 rounded-sm", CORES[situacao].etiqueta)} />
                    {texto}
                </li>
            ))}
        </ul>
    );
}
