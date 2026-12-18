import { MobileEntryRow } from "@/components/lancamento/lista/celular/MobileEntryRow";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import type { LinhaLancamento } from "@/lib/utils/listaLancamentos";
import { linhaReceitaCelular } from "../../configReceita";

type MobileIncomeRowProps = {
    linha: LinhaLancamento;
    onAbrirConta(linha: LinhaLancamento): void;
    onReceber(receita: ItemLista): void;
};

export function MobileIncomeRow({ linha, onAbrirConta, onReceber }: MobileIncomeRowProps) {
    const { item, podeBaixar } = linha;
    const { circulo, detalhe, valor } = linhaReceitaCelular(linha);

    return (
        <MobileEntryRow
            circulo={{ ...circulo, onBaixar: podeBaixar ? () => onReceber(item) : undefined }}
            titulo={item.descricao} observacao={item.observacoes} detalhe={detalhe} valor={valor}
            onAbrir={() => onAbrirConta(linha)}
        />
    );
}
