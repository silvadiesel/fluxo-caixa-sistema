import { invalidarCache } from "@/lib/config/queryClient";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { avisoErro, avisoNeutro, avisoOk, type AcaoAviso } from "@/lib/utils/avisos";
import { textosDoTipo } from "@/lib/utils/lancamento";

type DadosBaixa = Pick<ItemLista, "status" | "data">;

/** `recarregar` é para o que a tela guarda fora do cache; o cache de todas as telas é invalidado a cada ação. */
export function useLancamentoAcoes(tipo: TipoLancamento, recarregar?: () => void) {
  const { endpoint, nome, baixada, excluida } = textosDoTipo(tipo);

  function alterarBaixa(id: number, payload: DadosBaixa) {
    return fetch(`${endpoint}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  }

  async function executar(
    pedido: () => Promise<Response>,
    mensagem: string,
    descricao: string,
    tentarDeNovo: () => void,
  ) {
    try {
      const resposta = await pedido();
      if (!resposta.ok) throw new Error(`Entry request failed (${resposta.status})`);
    } catch {
      avisoErro(mensagem, {
        descricao,
        acao: { rotulo: "Tentar de novo", onClick: tentarDeNovo },
      });
      return false;
    }

    void invalidarCache();
    recarregar?.();
    return true;
  }

  async function desfazer(id: number, original: DadosBaixa) {
    const desfeita = await executar(
      () => alterarBaixa(id, original),
      "Não deu para desfazer a baixa",
      `A ${nome} continua ${baixada}.`,
      () => void desfazer(id, original),
    );
    if (desfeita) avisoNeutro("Baixa desfeita", { descricao: `A ${nome} voltou para Pendente` });
  }

  // fecharConfirmacao: a confirmação fica aberta depois de uma falha; se o "Tentar de novo" do aviso der certo, ela fecha.
  async function baixar(item: ItemLista, data: string, fecharConfirmacao?: () => void): Promise<boolean> {
    const original = { status: item.status, data: item.data };
    const baixou = await executar(
      () => alterarBaixa(item.id, { status: "pago", data }),
      `Não deu para marcar como ${baixada}`,
      `A ${nome} continua pendente.`,
      () => void baixar(item, data, fecharConfirmacao).then((ok) => { if (ok) fecharConfirmacao?.(); }),
    );
    if (baixou) {
      const acao: AcaoAviso = { rotulo: "Desfazer", onClick: () => void desfazer(item.id, original) };
      avisoOk(`${item.descricao} marcada como ${baixada}`, { acao });
    }
    return baixou;
  }

  async function excluir(item: ItemLista, fecharConfirmacao?: () => void): Promise<boolean> {
    const excluiu = await executar(
      () => fetch(`${endpoint}/${item.id}`, { method: "DELETE" }),
      `Não deu para excluir a ${nome}`,
      "Ela continua na lista.",
      () => void excluir(item, fecharConfirmacao).then((ok) => { if (ok) fecharConfirmacao?.(); }),
    );
    if (excluiu) avisoOk(excluida);
    return excluiu;
  }

  return { baixar, excluir };
}
