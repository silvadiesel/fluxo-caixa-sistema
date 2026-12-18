import { Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import {
    avisoExclusaoPermanente,
    DeleteEntryCard,
    useConfirmacaoExclusao,
    type DeleteEntryModalProps,
} from "./DeleteEntryModal";
import { Folha, botaoFolhaCls } from "./Folha";

type DeleteEntrySheetProps = DeleteEntryModalProps;

export function DeleteEntrySheet({ lancamento, onOpenChange, onExcluir }: DeleteEntrySheetProps) {
    const { ocupado, mudarAberto, confirmar } = useConfirmacaoExclusao(onExcluir, onOpenChange);
    if (!lancamento) return null;

    const botao = cn(botaoFolhaCls, "disabled:cursor-default disabled:opacity-50");

    return (
        <Folha open onOpenChange={mudarAberto} titulo={`Excluir ${lancamento.tipo}?`}>
            <p className="-mt-1.5 mb-3 text-[13.5px] font-semibold text-muted-foreground">
                {avisoExclusaoPermanente}
            </p>
            <DeleteEntryCard lancamento={lancamento} />
            <div className="mt-2.5 flex gap-2.5">
                <button type="button" className={botao} disabled={ocupado} onClick={() => mudarAberto(false)}>
                    Cancelar
                </button>
                <button type="button"
                    className={cn(botao, "flex items-center justify-center gap-1.75 bg-destructive text-destructive-foreground")}
                    disabled={ocupado} onClick={confirmar}>
                    <Trash2 aria-hidden className="size-4.5" /> Excluir
                </button>
            </div>
        </Folha>
    );
}
