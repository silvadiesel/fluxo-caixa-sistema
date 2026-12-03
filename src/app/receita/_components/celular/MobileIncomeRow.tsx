import { Check, Minus } from "lucide-react";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { cn } from "@/lib/utils";
import { moeda } from "@/lib/utils/resumoUtils";
import type { LinhaReceita } from "../../utils";

type MobileIncomeRowProps = {
    linha: LinhaReceita;
    onAbrirConta(linha: LinhaReceita): void;
    onReceber(receita: ReceitaDadosUI): void;
};

export function MobileIncomeRow({ linha, onAbrirConta, onReceber }: MobileIncomeRowProps) {
    const { receita, situacao, mesDoAtraso, podeReceber } = linha;
    const { categoria, descricao, observacoes, status, valor } = receita;
    const atrasada = situacao === "Atrasada";
    const categoriaStatus = atrasada ? `${categoria} · atrasada${mesDoAtraso ? ` de ${mesDoAtraso}` : ""}` : categoria;

    return (
        <li className="flex items-center gap-1 border-t border-divisoria first:border-t-0">
            {podeReceber ? (
                <button type="button" aria-label={`Receber ${descricao}`} onClick={() => onReceber(receita)}
                    className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <span aria-hidden className={cn("size-7.5 rounded-full",
                        atrasada ? "bg-atrasada" : "border-2 border-muted-foreground/45")} />
                </button>
            ) : (
                <span role="img" aria-label={status} className="grid size-11 shrink-0 place-items-center">
                    <span aria-hidden className={cn("grid size-7.5 place-items-center rounded-full",
                        status === "Recebido" ? "bg-lima-forte" : "bg-divisoria")}>
                        {status === "Recebido" ? <Check className="size-4 stroke-3" /> : <Minus className="size-4" />}
                    </span>
                </span>
            )}
            <button type="button" onClick={() => onAbrirConta(linha)}
                className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-x-2 rounded-lg py-2.5 pr-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="min-w-0 flex-1">
                    <span title={descricao} className="block truncate text-sm font-bold">{descricao}</span>
                    {observacoes && (
                        <span title={observacoes} className="block truncate text-xs font-semibold text-muted-foreground">
                            {observacoes}
                        </span>
                    )}
                    <span title={categoriaStatus} className="block truncate text-xs font-semibold text-muted-foreground">
                        {categoriaStatus}
                    </span>
                </span>
                <span className="shrink-0 font-titulo text-sm font-extrabold whitespace-nowrap tabular-nums">{moeda(valor)}</span>
            </button>
        </li>
    );
}
