import { MobileEntryRow } from "@/components/lancamento/lista/celular/MobileEntryRow";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import type { LinhaLancamento } from "@/lib/utils/listaLancamentos";
import { linhaDespesaCelular } from "../../configDespesa";

type MobileExpenseRowProps = {
    linha: LinhaLancamento;
    onAbrirConta(linha: LinhaLancamento): void;
    onPagar(despesa: ItemLista): void;
};

export function MobileExpenseRow({ linha, onAbrirConta, onPagar }: MobileExpenseRowProps) {
    const { item, podeBaixar } = linha;
    const { circulo, ...opcoes } = linhaDespesaCelular(linha);

    return (
        <MobileEntryRow
            {...opcoes}
            circulo={{ ...circulo, onBaixar: podeBaixar ? () => onPagar(item) : undefined }}
            titulo={item.descricao} observacao={item.observacoes}
            onAbrir={() => onAbrirConta(linha)}
        />
    );
}
