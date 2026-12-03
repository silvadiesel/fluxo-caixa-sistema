import { ArrowUpRight, Check, Pencil, Trash2 } from "lucide-react";
import { ModalDelete } from "@/components/deleteModal";
import { Button } from "@/components/ui/button";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { cn } from "@/lib/utils";
import { mesCurto, moeda } from "@/lib/utils/resumoUtils";
import { ehAtrasada, parcelaDe } from "../utils";

type LinhaReceitaProps = {
    receita: ReceitaDadosUI;
    hoje: string;
    onReceber(): void;
    onEditar(): void;
    onExcluir(): void;
};

const coresStatus = {
    Recebido: "bg-lima text-lime-800",
    Pendente: "bg-pendente text-[#7a5a00]",
    Atrasada: "bg-atrasada text-[#7a5a00]",
    Cancelado: "bg-background text-muted-foreground",
};

const selo = "max-w-full truncate rounded-full bg-background px-2 py-0.5 text-[11px] font-extrabold text-muted-foreground";
const botaoIcone = "cursor-pointer rounded-full bg-background text-muted-foreground hover:bg-border";

export function LinhaReceita({ receita, hoje, onReceber, onEditar, onExcluir }: LinhaReceitaProps) {
    const parcela = parcelaDe(receita.descricao);
    const descricao = parcela ? receita.descricao.slice(0, -(parcela.length + 2)).trimEnd() : receita.descricao;
    const status = ehAtrasada(receita, hoje) ? "Atrasada" : receita.status;
    const statusComMes = status === "Atrasada" && receita.data.slice(0, 7) !== hoje.slice(0, 7);
    const observacao = receita.observacoes?.trim();

    return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3.25 sm:flex-nowrap">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-lima">
                <ArrowUpRight aria-hidden className="size-4.5" />
            </span>
            <div className="min-w-0 basis-[calc(100%-3rem)] sm:flex-1">
                <div className="flex min-w-0 items-center gap-1.5">
                    <p title={receita.descricao} className="min-w-0 truncate text-[14.5px] font-bold">
                        {descricao || receita.descricao}
                    </p>
                    {parcela && <span className={cn(selo, "shrink-0")}>parcela {parcela}</span>}
                    <span title={receita.categoria} className={cn(selo, "max-w-40 shrink-0")}>{receita.categoria}</span>
                </div>
                {observacao && <p title={receita.observacoes} className="truncate text-xs font-medium text-muted-foreground">Observação: {observacao}</p>}
            </div>
            <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[11.5px] font-extrabold whitespace-nowrap", coresStatus[status])}>
                {status}{statusComMes && ` · ${mesCurto(receita.data)}`}
            </span>
            <span className="ml-auto shrink-0 text-right font-titulo text-[15.5px] font-extrabold whitespace-nowrap tabular-nums sm:ml-0 sm:min-w-29.5">
                + {moeda(receita.valor)}
            </span>
            <div className="ml-auto flex shrink-0 justify-end gap-1.25 sm:ml-0 sm:w-40">
                {receita.status === "Pendente" && (
                    <Button type="button" size="sm" className="cursor-pointer rounded-full bg-lima text-xs font-extrabold text-lime-800 hover:bg-lima-forte" onClick={onReceber}>
                        <Check aria-hidden className="size-3.75" /> Recebi
                    </Button>
                )}
                <Button type="button" variant="ghost" size="icon-sm" aria-label="Editar" title="Editar" className={botaoIcone} onClick={onEditar}>
                    <Pencil aria-hidden className="size-3.75" />
                </Button>
                <ModalDelete
                    itemName={receita.descricao}
                    itemType="receita"
                    onConfirm={onExcluir}
                    trigger={
                        <Button type="button" variant="ghost" size="icon-sm" aria-label="Excluir" title="Excluir" className={botaoIcone}>
                            <Trash2 aria-hidden className="size-3.75" />
                        </Button>
                    }
                />
            </div>
        </div>
    );
}
