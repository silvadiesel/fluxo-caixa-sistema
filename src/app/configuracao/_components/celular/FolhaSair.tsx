import { Folha, botaoFolhaCls } from "@/components/lancamento/Folha";
import { cn } from "@/lib/utils";
import { iniciais } from "@/lib/utils/resumoUtils";

type FolhaSairProps = {
    open: boolean;
    onOpenChange(aberta: boolean): void;
    pessoa: { nome: string; email: string };
    onSair(): void;
};

/** O ModalSair do computador em forma de folha: mesmos textos, mostrando de qual conta a pessoa sai. */
export function FolhaSair({ open, onOpenChange, pessoa, onSair }: FolhaSairProps) {
    return (
        <Folha open={open} onOpenChange={onOpenChange} titulo="Sair da conta?">
            <p className="-mt-1.5 mb-3 text-[13.5px] font-semibold text-muted-foreground">
                Você vai precisar entrar de novo com seu email e senha.
            </p>
            <div className="mb-2.5 flex items-center gap-3 rounded-[20px] bg-background p-3.5">
                <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-sm font-extrabold text-primary-foreground">
                    {iniciais(pessoa.nome)}
                </span>
                <div className="min-w-0 flex-1">
                    <p title={pessoa.nome} className="truncate text-[15.5px] font-extrabold">{pessoa.nome}</p>
                    <p title={pessoa.email} className="truncate text-[12.5px] font-semibold text-muted-foreground">{pessoa.email}</p>
                </div>
            </div>
            <div className="mt-1 flex gap-2.5">
                <button type="button" className={botaoFolhaCls} onClick={() => onOpenChange(false)}>Cancelar</button>
                <button type="button" className={cn(botaoFolhaCls, "flex-[1.4] bg-primary text-primary-foreground")} onClick={onSair}>
                    Sair
                </button>
            </div>
        </Folha>
    );
}
