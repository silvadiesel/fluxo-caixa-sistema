import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { ItemResumo } from "@/lib/types/resumo.types";
import { moeda, rotuloQuando } from "@/lib/utils/resumoUtils";

export function LinhaLancamento({ item, hoje }: { item: ItemResumo; hoje: string }) {
    const Icone = item.tipo === "receita" ? ArrowUpRight : ArrowDownRight;
    const sinal = item.tipo === "receita" ? "+" : "−";
    const quando = `${rotuloQuando(item.data, hoje)} · ${item.categoria}`;

    return (
        <li className="flex items-center gap-3 border-t-2 border-dashed border-foreground/14 py-2 text-left first:border-t-0">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-[12px] bg-white/62">
                <Icone className="size-4.5" />
            </span>
            <span className="min-w-0 flex-1">
                <b className="block truncate text-[13.5px] font-bold" title={item.descricao}>
                    {item.descricao}
                </b>
                <small className="block truncate text-xs font-medium opacity-62" title={quando}>
                    {quando}
                </small>
            </span>
            <span className="font-titulo text-[15px] font-extrabold whitespace-nowrap tabular-nums">
                {sinal} {moeda(item.valor)}
            </span>
        </li>
    );
}
