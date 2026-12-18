import { StatusPill } from "@/components/lancamento/lista/StatusPill";
import { formatDateBR } from "@/lib/utils/dateUtils";
import { moeda } from "@/lib/utils/resumoUtils";
import { STATUS_CONTA, type ContaNaTela } from "../../calendarioUtils";

/** Props do `EntryDetailsSheet` para uma conta da Agenda, nos dois tipos. */
export function detalhesContaCelular(conta: ContaNaTela) {
    const receita = conta.tipo === "receita";
    const [status, cor] = STATUS_CONTA[conta.situacao];
    return {
        rotuloTipo: receita ? "Receita" : "Despesa",
        titulo: conta.descricao,
        valor: moeda(conta.valor),
        observacao: conta.observacoes,
        campos: [
            { rotulo: "Categoria", valor: conta.categoria },
            // Na conta paga, a data é a do pagamento, não o vencimento.
            { rotulo: receita || conta.pago ? "Data" : "Vencimento", valor: formatDateBR(conta.data), classeValor: "tabular-nums" },
        ],
        status: <dd><StatusPill className={cor}>{status}</StatusPill></dd>,
        // Paga ou recebida: só leitura.
        somenteLeitura: conta.pago,
        rotuloBaixa: conta.pago ? undefined : receita ? "Recebi" : "Paguei",
    };
}
