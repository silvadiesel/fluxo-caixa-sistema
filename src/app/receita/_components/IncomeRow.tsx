import { ArrowUpRight, Check, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EntryBadge } from "@/components/lancamento/lista/EntryBadge";
import { EntryRow } from "@/components/lancamento/lista/EntryRow";
import { StatusPill } from "@/components/lancamento/lista/StatusPill";
import { rotuloStatus } from "@/lib/utils/lancamento";
import type { LinhaLancamento } from "@/lib/utils/listaLancamentos";
import { moeda } from "@/lib/utils/resumoUtils";

type IncomeRowProps = {
    linha: LinhaLancamento;
    onReceber(): void;
    onEditar(): void;
    onExcluir(): void;
};

const coresStatus = {
    pago: "bg-lima text-lime-800",
    pendente: "bg-pendente text-[#7a5a00]",
    Atrasada: "bg-atrasada text-[#7a5a00]",
    cancelado: "bg-background text-muted-foreground",
};

const botaoIcone = "cursor-pointer rounded-full bg-background text-muted-foreground hover:bg-border";

export function IncomeIcon() {
    return <ArrowUpRight aria-hidden className="size-4.5" />;
}

export function IncomeRow({ linha, onReceber, onEditar, onExcluir }: IncomeRowProps) {
    const { item: receita, titulo, parcela, atrasada, mesDoAtraso, podeBaixar } = linha;
    const situacao = atrasada ? "Atrasada" : receita.status;

    return (
        <EntryRow
            icone={<IncomeIcon />}
            iconeClassName={receita.status === "cancelado" ? "bg-border text-muted-foreground" : "bg-lima"}
            titulo={titulo}
            tituloCompleto={receita.descricao}
            selos={<>
                {parcela && <EntryBadge className="shrink-0">parcela {parcela}</EntryBadge>}
                <EntryBadge tituloCompleto={receita.categoria} className="max-w-40 shrink-0">{receita.categoria}</EntryBadge>
            </>}
            observacao={receita.observacoes}
            status={<StatusPill className={coresStatus[situacao]}>
                {atrasada ? "Atrasada" : rotuloStatus("receita", receita.status)}{mesDoAtraso && ` · ${mesDoAtraso}`}
            </StatusPill>}
            valor={`+ ${moeda(receita.valor)}`}
            acoes={<>
                {podeBaixar && (
                    <Button type="button" size="sm" className="cursor-pointer rounded-full bg-lima text-xs font-extrabold text-lime-800 hover:bg-lima-forte" onClick={onReceber}>
                        <Check aria-hidden className="size-3.75" /> Recebi
                    </Button>
                )}
                <Button type="button" variant="ghost" size="icon-sm" aria-label="Editar" title="Editar" className={botaoIcone} onClick={onEditar}>
                    <Pencil aria-hidden className="size-3.75" />
                </Button>
                <Button type="button" variant="ghost" size="icon-sm" aria-label="Excluir" title="Excluir" className={botaoIcone} onClick={onExcluir}>
                    <Trash2 aria-hidden className="size-3.75" />
                </Button>
            </>}
        />
    );
}
