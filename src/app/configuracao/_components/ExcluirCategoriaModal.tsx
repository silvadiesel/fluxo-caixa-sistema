import { ArrowDownRight, ArrowUpRight, Trash2 } from "lucide-react";
import { ConfirmModal } from "@/components/ConfirmModal";
import { avisoExclusaoPermanente, useConfirmacaoExclusao } from "@/components/lancamento/DeleteEntryModal";
import { cn } from "@/lib/utils";
import type { Exclusao } from "../useTelaConfiguracao";

type ExcluirCategoriaModalProps = {
    exclusao: Exclusao | null;
    onOpenChange(aberto: boolean): void;
    onExcluir(): Promise<boolean>;
    onDesativar(): void;
};

export function ExcluirCategoriaModal({ exclusao, onOpenChange, onExcluir, onDesativar }: ExcluirCategoriaModalProps) {
    const { ocupado, mudarAberto, confirmar } = useConfirmacaoExclusao(onExcluir, onOpenChange);
    if (!exclusao) return null;
    const { natureza, categoria, acao, detalhe, nota } = exclusao;
    const Icone = natureza === "receita" ? ArrowUpRight : ArrowDownRight;

    const botao = acao === "excluir"
        ? { texto: <><Trash2 aria-hidden className="size-4" /> Excluir</>, onConfirmar: confirmar, variante: "perigo" as const }
        : acao === "desativar"
            ? { texto: "Desativar", onConfirmar: onDesativar, variante: "neutro" as const }
            : null;

    return (
        <ConfirmModal open onOpenChange={mudarAberto} titulo="Excluir categoria?" subtitulo={avisoExclusaoPermanente}
            textoConfirmar={botao?.texto} onConfirmar={botao?.onConfirmar} variante={botao?.variante} ocupado={ocupado}>
            <div className="flex items-center gap-3 rounded-[18px] bg-background px-4 py-3.5">
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-[13px] text-primary",
                    natureza === "receita" ? "bg-lima" : "bg-coral")}>
                    <Icone aria-hidden className="size-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                    <p title={categoria.nome} className="truncate text-[15px] font-extrabold">{categoria.nome}</p>
                    <p className="text-[12.5px] font-semibold text-muted-foreground">{detalhe}</p>
                </div>
            </div>
            <p className="mt-3 text-[13px] leading-[1.45] font-semibold text-[#55607a]">
                {nota.destaque && <b className="font-extrabold">{nota.destaque}</b>}{nota.resto}
            </p>
        </ConfirmModal>
    );
}
