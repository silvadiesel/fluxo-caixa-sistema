import { Pencil, Trash2 } from "lucide-react";
import { Folha, botaoFolhaCls } from "@/components/lancamento/Folha";
import dayjs from "@/lib/config/dayjs.config";
import { cn } from "@/lib/utils";
import { rotuloStatus } from "@/lib/utils/lancamento";
import type { LinhaLancamento } from "@/lib/utils/listaLancamentos";
import { moeda } from "@/lib/utils/resumoUtils";

type IncomeDetailsSheetProps = {
    linha: LinhaLancamento;
    onFechar(): void;
    onEditar(): void;
    onReceber(): void;
    onExcluir(): void;
};

const statusClasses = {
    pago: "bg-lima",
    pendente: "bg-pendente",
    Atrasada: "bg-atrasada",
    cancelado: "bg-divisoria",
};

export function IncomeDetailsSheet({ linha, onFechar, onEditar, onReceber, onExcluir }: IncomeDetailsSheetProps) {
    const { item: { descricao, categoria, data, valor, observacoes, status }, atrasada, podeBaixar } = linha;
    const situacao = atrasada ? "Atrasada" : status;
    const detalhe = "flex items-start justify-between gap-3 border-t border-divisoria py-2.5";

    return (
        <Folha open onOpenChange={(aberto) => { if (!aberto) onFechar(); }} titulo={descricao}>
            <div className="min-h-0 overflow-y-auto">
                <p className="text-[11px] font-extrabold tracking-[0.07em] text-muted-foreground uppercase">Receita</p>
                <p className="mb-3 font-titulo text-[34px] font-extrabold tracking-[-0.03em] whitespace-nowrap tabular-nums">
                    {moeda(valor)}
                </p>
                <dl className="text-sm font-bold">
                    <div className={detalhe}>
                        <dt className="text-muted-foreground">Categoria</dt>
                        <dd className="min-w-0 text-right wrap-anywhere">{categoria}</dd>
                    </div>
                    <div className={detalhe}>
                        <dt className="text-muted-foreground">Data</dt>
                        <dd className="tabular-nums">{dayjs(data).format("DD/MM/YYYY")}</dd>
                    </div>
                    <div className={detalhe}>
                        <dt className="text-muted-foreground">Status</dt>
                        <dd className={cn("rounded-full px-2.5 py-0.5 text-xs", statusClasses[situacao])}>{atrasada ? "Atrasada" : rotuloStatus("receita", status)}</dd>
                    </div>
                    <div className="space-y-1 border-t border-divisoria py-2.5">
                        <dt className="text-muted-foreground">Observação</dt>
                        <dd className="wrap-anywhere whitespace-pre-wrap">{observacoes || "—"}</dd>
                    </div>
                </dl>
            </div>
            <div className="mt-3 flex shrink-0 gap-2">
                <button type="button" aria-label="Excluir" onClick={onExcluir}
                    className={cn(botaoFolhaCls, "grid w-12 flex-none place-items-center text-destructive")}>
                    <Trash2 aria-hidden className="size-4.5" />
                </button>
                <button type="button" onClick={onEditar} className={cn(botaoFolhaCls, "flex items-center justify-center gap-1.5")}>
                    <Pencil aria-hidden className="size-4.5" /> Editar
                </button>
                {podeBaixar && (
                    <button type="button" onClick={onReceber} className={cn(botaoFolhaCls, "flex-[1.5] bg-primary text-primary-foreground")}>
                        Recebi
                    </button>
                )}
            </div>
        </Folha>
    );
}
