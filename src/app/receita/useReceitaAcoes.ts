import type { ReceitaDadosUI, ReceitaUpdatePayload } from "@/lib/types/receitaModal.types";
import { avisoErro, avisoNeutro, avisoOk, type AcaoAviso } from "@/lib/utils/avisos";
import { uiToApiStatus } from "./utils";

function patchReceita(id: number, payload: ReceitaUpdatePayload) {
  return fetch(`/api/receitaApi/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function useReceitaAcoes(recarregar: () => void) {
  async function executar(
    pedido: () => Promise<Response>,
    mensagem: string,
    descricao: string,
    tentarDeNovo: () => void,
  ) {
    try {
      const resposta = await pedido();
      if (!resposta.ok) throw new Error(`Receita request failed (${resposta.status})`);
    } catch {
      avisoErro(mensagem, {
        descricao,
        acao: { rotulo: "Tentar de novo", onClick: tentarDeNovo },
      });
      return false;
    }

    recarregar();
    return true;
  }

  async function desfazer(id: number, original: ReceitaUpdatePayload) {
    const desfeita = await executar(
      () => patchReceita(id, original),
      "Não deu para desfazer a baixa",
      "A receita continua recebida.",
      () => void desfazer(id, original),
    );
    if (desfeita) avisoNeutro("Baixa desfeita", { descricao: "A receita voltou para Pendente" });
  }

  async function receber(r: ReceitaDadosUI, data: string): Promise<boolean> {
    const original = { status: uiToApiStatus[r.status], data: r.data };
    const recebida = await executar(
      () => patchReceita(r.id, { status: "pago", data }),
      "Não deu para marcar como recebida",
      "A receita continua pendente.",
      () => void receber(r, data),
    );
    if (recebida) {
      const acao: AcaoAviso = { rotulo: "Desfazer", onClick: () => void desfazer(r.id, original) };
      avisoOk(`${r.descricao} marcada como recebida`, { acao });
    }
    return recebida;
  }

  async function excluir(r: ReceitaDadosUI): Promise<boolean> {
    const excluida = await executar(
      () => fetch(`/api/receitaApi/${r.id}`, { method: "DELETE" }),
      "Não deu para excluir a receita",
      "Ela continua na lista.",
      () => void excluir(r),
    );
    if (excluida) avisoOk("Receita excluída");
    return excluida;
  }

  return { receber, excluir };
}
