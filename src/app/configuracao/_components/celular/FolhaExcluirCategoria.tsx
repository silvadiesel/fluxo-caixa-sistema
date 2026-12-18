import { ArrowDownRight, ArrowUpRight, Trash2 } from "lucide-react";
import { avisoExclusaoPermanente, useConfirmacaoExclusao } from "@/components/lancamento/DeleteEntryModal";
import { Folha, botaoFolhaCls } from "@/components/lancamento/Folha";
import { cn } from "@/lib/utils";
import type { Exclusao } from "../../useTelaConfiguracao";

type FolhaExcluirCategoriaProps = {
    exclusao: Exclusao | null;
    onOpenChange(aberta: boolean): void;
    onExcluir(): Promise<boolean>;
    onDesativar(): void;
};

/** A versão em folha do ExcluirCategoriaModal: em uso, só "Desativar" (se ainda ativa); sem uso, "Excluir". */
export function FolhaExcluirCategoria({ exclusao, onOpenChange, onExcluir, onDesativar }: FolhaExcluirCategoriaProps) {
    const { ocupado, mudarAberto, confirmar } = useConfirmacaoExclusao(onExcluir, onOpenChange);
    if (!exclusao) return null;
    const { natureza, categoria, acao, detalhe, nota } = exclusao;
    const Icone = natureza === "receita" ? ArrowUpRight : ArrowDownRight;
    const botao = cn(botaoFolhaCls, "disabled:cursor-default disabled:opacity-50");

    return (
        <Folha open onOpenChange={mudarAberto} titulo="Excluir categoria?">
            <p className="-mt-1.5 mb-3 text-[13.5px] font-semibold text-muted-foreground">{avisoExclusaoPermanente}</p>
            <div className="flex items-center gap-3 rounded-[20px] bg-background p-3.5">
                <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-xl text-primary",
                    natureza === "receita" ? "bg-lima" : "bg-coral")}>
                    <Icone className="size-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                    <p title={categoria.nome} className="truncate text-[15.5px] font-extrabold">{categoria.nome}</p>
                    <p title={detalhe} className="truncate text-[12.5px] font-semibold text-muted-foreground">{detalhe}</p>
                </div>
            </div>
            <p className="mt-2.5 rounded-2xl bg-background px-3.5 py-3 text-[13px] leading-[1.45] font-semibold text-[#55607a]">
                {nota.destaque && <b className="font-extrabold">{nota.destaque}</b>}{nota.resto}
            </p>
            <div className="mt-3.5 flex gap-2.5">
                <button type="button" className={botao} disabled={ocupado} onClick={() => mudarAberto(false)}>Cancelar</button>
                {acao === "excluir" && (
                    <button type="button" className={cn(botao, "flex items-center justify-center gap-1.75 bg-destructive text-destructive-foreground")}
                        disabled={ocupado} onClick={confirmar}>
                        <Trash2 aria-hidden className="size-4.5" /> Excluir
                    </button>
                )}
                {acao === "desativar" && (
                    <button type="button" className={cn(botao, "bg-primary text-primary-foreground")} onClick={onDesativar}>
                        Desativar
                    </button>
                )}
            </div>
        </Folha>
    );
}
