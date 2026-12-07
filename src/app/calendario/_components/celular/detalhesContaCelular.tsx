import { StatusPill } from "@/components/lancamento/lista/StatusPill";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { formatDateBR } from "@/lib/utils/dateUtils";
import { moeda } from "@/lib/utils/resumoUtils";
import { situacao, STATUS_CONTA } from "../../calendarioUtils";

/** Props do `EntryDetailsSheet` para uma conta da Agenda, nos dois tipos. */
export function detalhesContaCelular(conta: ContaCalendario, hoje: string) {
    const receita = conta.tipo === "receita";
    const [status, cor] = STATUS_CONTA[situacao(conta, hoje)];
    return {
        rotuloTipo: receita ? "Receita" : "Despesa",
        titulo: conta.descricao,
        valor: moeda(conta.valor),
        observacao: conta.observacoes,
        campos: [
            { rotulo: "Categoria", valor: conta.categoria },
            { rotulo: receita ? "Data" : "Vencimento", valor: formatDateBR(conta.data), classeValor: "tabular-nums" },
        ],
        status: <dd><StatusPill className={cor}>{status}</StatusPill></dd>,
        rotuloBaixa: receita ? "Recebi" : "Paguei",
    };
}
