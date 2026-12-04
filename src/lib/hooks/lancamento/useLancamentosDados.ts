import { useCallback, useEffect, useRef, useState } from "react";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { ListaLancamentosResposta, OrdemLista, ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import { avisoErro } from "@/lib/utils/avisos";
import { textosDoTipo } from "@/lib/utils/lancamento";
import { qs } from "@/lib/utils/queryUtils";

export interface PaginacaoLancamentos {
  inicio: number;
  page: number;
}

interface Opcoes {
  tipo: TipoLancamento;
  usuarioId: number | undefined;
  versao: number;
  filtros: string;
  ordem: OrdemLista;
  pageSize: number;
  paginacao: PaginacaoLancamentos;
  ajustarPagina: (page: number) => void;
}

interface Resultado {
  chave: string;
  revisao: number;
  versao: number;
  inicio: number;
  page: number;
  paginas: ListaLancamentosResposta[];
  resumo: ResumoLancamentos;
  totalPaginas: number;
}

async function buscar<T>(url: string, signal: AbortSignal): Promise<T> {
  const resposta = await fetch(url, { cache: "no-store", signal });
  if (!resposta.ok) throw new Error(`Entry request failed (${resposta.status})`);
  return resposta.json();
}

export function useLancamentosDados({
  tipo, usuarioId, versao, filtros, ordem, pageSize, paginacao: { inicio, page }, ajustarPagina,
}: Opcoes) {
  const { endpoint, nomePlural } = textosDoTipo(tipo);
  const [revisao, setRevisao] = useState(0);
  const recarregar = useCallback(() => setRevisao((atual) => atual + 1), []);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const ultimoResultado = useRef<Resultado | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(false);
  const chave = qs({ tipo, usuarioId, filtros, ordem, pageSize });

  useEffect(() => {
    if (!usuarioId) {
      ultimoResultado.current = null;
      setResultado(null);
      setCarregando(false);
      setErro(false);
      return;
    }

    const controller = new AbortController();
    const { signal } = controller;
    const ultimo = ultimoResultado.current;
    const anteriores = ultimo && ultimo.chave === chave &&
      ultimo.versao === versao && ultimo.revisao === revisao &&
      ultimo.inicio === inicio && ultimo.page === page - 1 && inicio < page
      ? ultimo.paginas
      : [];

    setCarregando(true);
    setErro(false);

    async function carregar() {
      try {
        const novasPaginas = Array.from({ length: page - inicio + 1 - anteriores.length }, (_, i) => {
          const numero = inicio + anteriores.length + i;
          const query = qs({ ordem, page: numero, pageSize });
          return buscar<ListaLancamentosResposta>(`${endpoint}?${filtros}&${query}`, signal);
        });
        const [novas, { data: resumo }] = await Promise.all([
          Promise.all(novasPaginas),
          buscar<{ data: ResumoLancamentos }>(`${endpoint}/resumo?${filtros}`, signal),
        ]);
        if (signal.aborted) return;

        const paginas = [...anteriores, ...novas];
        const totalPaginas = Math.max(1, Math.ceil(novas[0].meta.total / pageSize));
        if (page > totalPaginas) {
          ajustarPagina(totalPaginas);
          return;
        }
        const atualizado = { chave, revisao, versao, inicio, page, paginas, resumo, totalPaginas };
        ultimoResultado.current = atualizado;
        setResultado(atualizado);
        setCarregando(false);
      } catch {
        if (signal.aborted) return;
        controller.abort();
        setCarregando(false);
        setErro(true);
        avisoErro(`Não deu para carregar as ${nomePlural}`, {
          id: `carregar-${nomePlural}`,
          acao: { rotulo: "Recarregar", onClick: recarregar },
        });
      }
    }

    void carregar();
    return () => controller.abort();
  }, [endpoint, nomePlural, usuarioId, versao, filtros, ordem, pageSize, inicio, page, chave, revisao, ajustarPagina, recarregar]);

  const atual = usuarioId && resultado?.chave === chave ? resultado : null;
  const paginas = atual?.inicio === inicio && atual.page <= page ? atual.paginas : [];
  const dias: ListaLancamentosResposta["dias"] = {};
  for (const pagina of paginas) Object.assign(dias, pagina.dias);
  return {
    itens: paginas.flatMap((pagina) => pagina.data),
    dias,
    resumo: atual?.resumo ?? null,
    totalPaginas: atual?.totalPaginas ?? 1,
    carregando,
    erro,
    recarregar,
  };
}
