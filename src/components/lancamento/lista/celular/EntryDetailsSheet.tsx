import type { ReactNode } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Folha, botaoFolhaCls } from "@/components/lancamento/Folha";
import { cn } from "@/lib/utils";

type EntryDetailsSheetProps = {
    rotuloTipo: string;
    titulo: string;
    valor: string;
    status: ReactNode;
    campos: { rotulo: string; valor: string; classeValor?: string }[];
    observacao?: string | null;
    rotuloBaixa?: string;
    /** Só o botão Fechar no rodapé: a conta paga da Agenda. */
    somenteLeitura?: boolean;
    onBaixar?(): void;
    onFechar(): void;
    onEditar(): void;
    onExcluir(): void;
};

const detalhe = "flex items-start justify-between gap-3 border-t border-divisoria py-2.5";

export function EntryDetailsSheet({
    rotuloTipo, titulo, valor, status, campos, observacao, rotuloBaixa, somenteLeitura = false, onBaixar, onFechar, onEditar, onExcluir,
}: EntryDetailsSheetProps) {
    return (
        <Folha open onOpenChange={(aberto) => { if (!aberto) onFechar(); }} titulo={titulo}>
            <div className="min-h-0 overflow-y-auto">
                <p className="text-[11px] font-extrabold tracking-[0.07em] text-muted-foreground uppercase">{rotuloTipo}</p>
                <p className="mb-3 font-titulo text-[34px] font-extrabold tracking-[-0.03em] whitespace-nowrap tabular-nums">
                    {valor}
                </p>
                <dl className="text-sm font-bold">
                    {campos.map(({ rotulo, valor, classeValor }) => (
                        <div key={rotulo} className={detalhe}>
                            <dt className="text-muted-foreground">{rotulo}</dt>
                            <dd className={classeValor ?? "min-w-0 text-right wrap-anywhere"}>{valor}</dd>
                        </div>
                    ))}
                    <div className={detalhe}>
                        <dt className="text-muted-foreground">Status</dt>
                        {status}
                    </div>
                    <div className="space-y-1 border-t border-divisoria py-2.5">
                        <dt className="text-muted-foreground">Observação</dt>
                        <dd className="wrap-anywhere whitespace-pre-wrap">{observacao || "—"}</dd>
                    </div>
                </dl>
            </div>
            {somenteLeitura ? (
                <div className="mt-3 flex shrink-0">
                    <button type="button" onClick={onFechar} className={cn(botaoFolhaCls, "flex-1")}>Fechar</button>
                </div>
            ) : (
                <div className="mt-3 flex shrink-0 gap-2">
                    <button type="button" aria-label="Excluir" onClick={onExcluir}
                        className={cn(botaoFolhaCls, "grid w-12 flex-none place-items-center text-destructive")}>
                        <Trash2 aria-hidden className="size-4.5" />
                    </button>
                    <button type="button" onClick={onEditar} className={cn(botaoFolhaCls, "flex items-center justify-center gap-1.5")}>
                        <Pencil aria-hidden className="size-4.5" /> Editar
                    </button>
                    {rotuloBaixa && onBaixar && (
                        <button type="button" onClick={onBaixar} className={cn(botaoFolhaCls, "flex-[1.5] bg-primary text-primary-foreground")}>
                            {rotuloBaixa}
                        </button>
                    )}
                </div>
            )}
        </Folha>
    );
}
