import { useCallback, useEffect, useRef, useState } from "react";
import type { ListaReceitasResposta, OrdemLista, ResumoReceitas } from "@/lib/types/receitaLista.types";
import { avisoErro } from "@/lib/utils/avisos";
import { qs } from "@/lib/utils/queryUtils";

export interface PaginacaoReceitas {
  inicio: number;
  page: number;
}

interface Opcoes {
  usuarioId: number | undefined;
  versao: number;
  filtros: string;
  ordem: OrdemLista;
  pageSize: number;
  paginacao: PaginacaoReceitas;
  ajustarPagina: (page: number) => void;
}

interface Resultado {
  chave: string;
  revisao: number;
  versao: number;
  inicio: number;
  page: number;
  paginas: ListaReceitasResposta[];
  resumo: ResumoReceitas;
  totalPaginas: number;
}

async function buscar<T>(url: string, signal: AbortSignal): Promise<T> {
  const resposta = await fetch(url, { cache: "no-store", signal });
  if (!resposta.ok) throw new Error(`Receita request failed (${resposta.status})`);
  return resposta.json();
}

export function useReceitaDados({
  usuarioId, versao, filtros, ordem, pageSize, paginacao: { inicio, page }, ajustarPagina,
}: Opcoes) {
  const [revisao, setRevisao] = useState(0);
  const recarregar = useCallback(() => setRevisao((atual) => atual + 1), []);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const ultimoResultado = useRef<Resultado | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(false);
  const chave = qs({ usuarioId, filtros, ordem, pageSize });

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
          return buscar<ListaReceitasResposta>(`/api/receitaApi?${filtros}&${query}`, signal);
        });
        const [novas, { data: resumo }] = await Promise.all([
          Promise.all(novasPaginas),
          buscar<{ data: ResumoReceitas }>(`/api/receitaApi/resumo?${filtros}`, signal),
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
        avisoErro("Não deu para carregar as receitas", {
          id: "carregar-receitas",
          acao: { rotulo: "Recarregar", onClick: recarregar },
        });
      }
    }

    void carregar();
    return () => controller.abort();
  }, [usuarioId, versao, filtros, ordem, pageSize, inicio, page, chave, revisao, ajustarPagina, recarregar]);

  const atual = usuarioId && resultado?.chave === chave ? resultado : null;
  const paginas = atual?.inicio === inicio && atual.page <= page ? atual.paginas : [];
  const dias: ListaReceitasResposta["dias"] = {};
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
