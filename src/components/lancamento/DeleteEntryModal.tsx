import { useState } from "react";
import { ArrowDownRight, ArrowUpRight, Trash2 } from "lucide-react";
import { ConfirmModal } from "@/components/ConfirmModal";
import dayjs from "@/lib/config/dayjs.config";
import type { Lancamento } from "@/lib/types/lancamento.types";
import { cn } from "@/lib/utils";
import { detalheDoLancamento, parcelaDe } from "@/lib/utils/lancamento";
import { dinheiroDoItem } from "@/lib/utils/resumoUtils";

export type DeleteEntryModalProps = {
    lancamento: Lancamento | null;
    onOpenChange(aberto: boolean): void;
    onExcluir(): Promise<boolean>;
};

export const avisoExclusaoPermanente = "Esta ação é permanente e não pode ser desfeita.";

export function useConfirmacaoExclusao(
    onExcluir: DeleteEntryModalProps["onExcluir"],
    onOpenChange: DeleteEntryModalProps["onOpenChange"],
) {
    const [ocupado, setOcupado] = useState(false);

    function mudarAberto(aberto: boolean) {
        if (!ocupado) onOpenChange(aberto);
    }

    async function confirmar() {
        setOcupado(true);
        try {
            if (await onExcluir()) onOpenChange(false);
        } finally {
            setOcupado(false);
        }
    }

    return { ocupado, mudarAberto, confirmar };
}

export function DeleteEntryCard({ lancamento }: { lancamento: Lancamento }) {
    const { tipo, descricao, status } = lancamento;
    const receita = tipo === "receita";
    const Icon = receita ? ArrowUpRight : ArrowDownRight;
    const detalhe = detalheDoLancamento(lancamento, dayjs().format("YYYY-MM-DD"));

    return (
        <>
            <div className="flex items-center gap-3 rounded-[18px] bg-background px-4 py-3.5">
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-[13px]",
                    status === "cancelado" ? "bg-border text-muted-foreground" : receita ? "bg-lima text-primary" : "bg-coral text-primary")}>
                    <Icon aria-hidden className="size-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                    <p title={descricao} className="truncate text-[15px] font-extrabold">{descricao}</p>
                    <p title={detalhe} className="truncate text-[12.5px] font-semibold text-muted-foreground">{detalhe}</p>
                </div>
                <span className="shrink-0 font-titulo text-[17px] font-extrabold whitespace-nowrap tabular-nums">
                    {dinheiroDoItem(lancamento)}
                </span>
            </div>
            {parcelaDe(descricao) && (
                <p className="mt-3 text-[13px] font-semibold text-muted-foreground">
                    Só esta parcela é excluída. As outras parcelas continuam.
                </p>
            )}
        </>
    );
}

export function DeleteEntryModal({ lancamento, onOpenChange, onExcluir }: DeleteEntryModalProps) {
    const { ocupado, mudarAberto, confirmar } = useConfirmacaoExclusao(onExcluir, onOpenChange);
    if (!lancamento) return null;

    return (
        <ConfirmModal open onOpenChange={mudarAberto}
            titulo={`Excluir ${lancamento.tipo}?`} subtitulo={avisoExclusaoPermanente}
            textoConfirmar={<><Trash2 aria-hidden className="size-4" /> Excluir</>} onConfirmar={confirmar} variante="perigo" ocupado={ocupado}>
            <DeleteEntryCard lancamento={lancamento} />
        </ConfirmModal>
    );
}
