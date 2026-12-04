import { Check, Pencil, Trash2 } from "lucide-react";
import { EntryRow } from "@/components/lancamento/lista/EntryRow";
import { Button } from "@/components/ui/button";
import type { LinhaLancamento } from "@/lib/utils/listaLancamentos";
import { acoesLinhaDespesa, opcoesLinhaDespesa } from "../configDespesa";

type ExpenseRowProps = {
    linha: LinhaLancamento;
    onPagar(): void;
    onEditar(): void;
    onExcluir(): void;
};

export function ExpenseRow({ linha, onPagar, onEditar, onExcluir }: ExpenseRowProps) {
    const { pagar, editar, excluir, classePagar, classeIcone } = acoesLinhaDespesa;
    return (
        <EntryRow {...opcoesLinhaDespesa(linha)} acoes={<>
            {linha.podeBaixar && (
                <Button type="button" size="sm" className={classePagar} onClick={onPagar}>
                    <Check aria-hidden className="size-3.75" /> {pagar}
                </Button>
            )}
            <Button type="button" variant="ghost" size="icon-sm" aria-label={editar} title={editar} className={classeIcone} onClick={onEditar}>
                <Pencil aria-hidden className="size-3.75" />
            </Button>
            <Button type="button" variant="ghost" size="icon-sm" aria-label={excluir} title={excluir} className={classeIcone} onClick={onExcluir}>
                <Trash2 aria-hidden className="size-3.75" />
            </Button>
        </>} />
    );
}
