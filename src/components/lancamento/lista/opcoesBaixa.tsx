import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import { moeda } from "@/lib/utils/resumoUtils";

// Textos da confirmação de baixa (modal e folha), usados pelas listas e pela Tela inicial.
const porTipo = {
    receita: {
        titulo: "Marcar como recebida?",
        subtitulo: "Confira a data do recebimento.",
        rotuloData: "Recebida em",
        textoConfirmar: "Sim, recebi",
        icone: <ArrowUpRight aria-hidden className="size-4.5" />,
        iconeClassName: "bg-lima",
    },
    despesa: {
        titulo: "Marcar como paga?",
        subtitulo: "Confira a data do pagamento.",
        rotuloData: "Paga em",
        textoConfirmar: "Sim, paguei",
        icone: <ArrowDownRight aria-hidden className="size-4.5" />,
        iconeClassName: "bg-coral",
    },
};

export function opcoesBaixa(tipo: TipoLancamento, item: Pick<ItemLista, "valor">) {
    return { ...porTipo[tipo], valor: moeda(item.valor) };
}
