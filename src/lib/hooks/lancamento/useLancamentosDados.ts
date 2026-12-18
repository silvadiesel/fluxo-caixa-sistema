import { useCallback, useEffect, useState } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { getQueryClient } from "@/lib/config/queryClient";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { ListaLancamentosResposta, OrdemLista } from "@/lib/types/lancamentoLista.types";
import { avisoErro } from "@/lib/utils/avisos";
import { consultaPaginaLancamentos, consultaResumoLancamentos } from "@/lib/utils/consultas";
import { textosDoTipo } from "@/lib/utils/lancamento";
import { qs } from "@/lib/utils/queryUtils";

export interface PaginacaoLancamentos {
  inicio: number;
  page: number;
}

interface Opcoes {
  tipo: TipoLancamento;
  usuarioId: number | undefined;
  filtros: string;
  ordem: OrdemLista;
  pageSize: number;
  paginacao: PaginacaoLancamentos;
  ajustarPagina: (page: number) => void;
}

/** As páginas de `inicio` a `page` (o "ver mais" do celular junta várias) e o resumo, cada uma no cache. */
export function useLancamentosDados({
  tipo, usuarioId, filtros, ordem, pageSize, paginacao: { inicio, page }, ajustarPagina,
}: Opcoes) {
  const { nomePlural } = textosDoTipo(tipo);
  const client = getQueryClient();
  const lista = { tipo, usuarioId, filtros };
  const numeros = Array.from({ length: Math.max(0, page - inicio + 1) }, (_, i) => inicio + i);
  const paginas = useQueries(
    { queries: numeros.map((numero) => consultaPaginaLancamentos(lista, ordem, pageSize, numero)) },
    client,
  );
  const resumo = useQuery(consultaResumoLancamentos(lista), client);
  const consultas = [...paginas, resumo];

  const recarregar = useCallback(() => {
    void client.invalidateQueries({ queryKey: ["lancamentos", tipo, usuarioId, filtros] });
  }, [client, tipo, usuarioId, filtros]);

  // Só erro de uma busca desta montagem: um erro antigo do cache não volta a avisar.
  const ultimoErro = Math.max(0, ...consultas.map((c) => (c.isError && c.isFetchedAfterMount ? c.errorUpdatedAt : 0)));
  useEffect(() => {
    if (!ultimoErro) return;
    avisoErro(`Não deu para carregar as ${nomePlural}`, {
      id: `carregar-${nomePlural}`,
      acao: { rotulo: "Recarregar", onClick: recarregar },
    });
  }, [ultimoErro, nomePlural, recarregar]);

  // As páginas entram em ordem: no "ver mais" as anteriores ficam na tela enquanto a próxima carrega.
  // Na primeira carga, a lista só aparece com o resumo e a primeira página prontos.
  const prontas: ListaLancamentosResposta[] = [];
  for (const pagina of paginas) {
    if (!pagina.data) break;
    prontas.push(pagina.data);
  }
  const visiveis = usuarioId && resumo.data && prontas.length > 0 ? prontas : [];

  // Ao trocar de página, a lista espera a página nova, mas o resumo e o total de páginas da mesma lista
  // continuam valendo: os cartões e o rodapé não somem.
  const chave = qs({ tipo, usuarioId, filtros, ordem, pageSize });
  const [exibida, setExibida] = useState<{ chave: string; total: number } | null>(null);
  const totalAgora = paginas.find((p) => p.data)?.data?.meta.total;
  if (visiveis.length > 0 && totalAgora !== undefined && (exibida?.chave !== chave || exibida.total !== totalAgora)) {
    setExibida({ chave, total: totalAgora });
  }
  const mesmaLista = exibida?.chave === chave ? exibida : null;
  const total = totalAgora ?? mesmaLista?.total;

  // Com a lista mais curta (outro filtro, uma exclusão), a página pedida pode deixar de existir.
  const totalPaginas = total === undefined ? 1 : Math.max(1, Math.ceil(total / pageSize));
  useEffect(() => {
    if (total !== undefined && page > totalPaginas) ajustarPagina(totalPaginas);
  }, [total, page, totalPaginas, ajustarPagina]);
  const dias: ListaLancamentosResposta["dias"] = {};
  for (const pagina of visiveis) Object.assign(dias, pagina.dias);
  return {
    itens: visiveis.flatMap((pagina) => pagina.data),
    dias,
    resumo: usuarioId && (visiveis.length > 0 || mesmaLista) ? resumo.data ?? null : null,
    totalPaginas,
    carregando: consultas.some((c) => c.isFetching),
    erro: consultas.some((c) => c.isError),
    recarregar,
  };
}
