import { useCallback, useState } from "react";
import dayjs from "@/lib/config/dayjs.config";
import { useAuth } from "@/lib/hooks/useAuth";
import { useCategorias } from "@/lib/hooks/useCategorias";
import { useFiltrosDaUrl } from "@/lib/hooks/useFiltrosDaUrl";
import { useLancamento } from "@/lib/hooks/useLancamento";
import { usePrefetchTela } from "@/lib/hooks/usePrefetchTela";
import { useTelaLarga } from "@/lib/hooks/useTelaLarga";
import type { StatusLancamento, TipoLancamento } from "@/lib/types/lancamento.types";
import type { ItemLista, OrdemLista } from "@/lib/types/lancamentoLista.types";
import { urlsDosTipos } from "@/lib/utils/filtrosUrl";
import { agruparLista, itemParaLancamento } from "@/lib/utils/listaLancamentos";
import { filtrosDaLista } from "@/lib/utils/consultas";
import { useDicas } from "./useDicas";
import { useLancamentoAcoes } from "./useLancamentoAcoes";
import { useLancamentosDados, type PaginacaoLancamentos } from "./useLancamentosDados";

const primeiraPagina = { inicio: 1, page: 1 };
export type FiltroStatusLancamento = "todos" | StatusLancamento;

export function useTelaLancamentos(tipo: TipoLancamento) {
  const hoje = dayjs().format("YYYY-MM-DD");
  const larga = useTelaLarga();
  const { user, isLoading } = useAuth();
  const usuarioId = isLoading ? undefined : user?.id;
  const { abrirNovo, abrirEdicao } = useLancamento();
  const adiantar = usePrefetchTela();
  const { categorias } = useCategorias({ natureza: tipo, usuarioId });

  const [paginacao, setPaginacao] = useState<PaginacaoLancamentos>(primeiraPagina);
  const [pageSize, salvarPageSize] = useState(10);
  const [ordem, salvarOrdem] = useState<OrdemLista>("hoje");
  const voltarParaPrimeira = () => setPaginacao(primeiraPagina);
  const {
    periodo, setPeriodo,
    busca, setBusca: salvarBusca, debouncedBusca,
    filtroStatus, setFiltroStatus: salvarStatus,
    verAtrasadas, setVerAtrasadas: salvarVerAtrasadas,
    filtroCategoria, setFiltroCategoria: salvarCategoria,
  } = useFiltrosDaUrl<FiltroStatusLancamento>(
    (status) => status ?? "todos",
    voltarParaPrimeira,
  );

  const filtros = filtrosDaLista({
    periodo,
    hoje,
    texto: debouncedBusca,
    status: filtroStatus === "todos" ? undefined : filtroStatus,
    categoria: filtroCategoria === "todas" ? undefined : filtroCategoria,
    atrasadas: verAtrasadas,
  });
  const temFiltro = Boolean(busca.trim()) || filtroStatus !== "todos" ||
    filtroCategoria !== "todas" || verAtrasadas;

  const ajustarPagina = useCallback((page: number) => {
    setPaginacao(({ inicio }) => ({ inicio: Math.min(inicio, page), page }));
  }, []);
  const { itens, dias, resumo, carregando, erro, recarregar, totalPaginas } = useLancamentosDados({
    tipo, usuarioId, filtros, ordem, pageSize, paginacao, ajustarPagina,
  });
  const { baixar, excluir } = useLancamentoAcoes(tipo);
  const grupos = agruparLista(itens, dias, hoje, ordem);

  const setFiltroCategoria = (valor: string) => {
    salvarCategoria(valor);
    voltarParaPrimeira();
  };
  const dicas = useDicas(tipo, { usuarioId, hoje, setPeriodo, setFiltroCategoria });

  function limparFiltros() {
    salvarBusca("");
    salvarStatus("todos");
    salvarCategoria("todas");
    salvarVerAtrasadas(false);
    voltarParaPrimeira();
  }

  function irParaPagina(n: number) {
    const page = Math.min(totalPaginas, Math.max(1, n));
    setPaginacao({ inicio: page, page });
  }

  function verMais() {
    if (carregando) return;
    setPaginacao((atual) => atual.page < totalPaginas ? { ...atual, page: atual.page + 1 } : atual);
  }

  function editar(item: ItemLista) {
    abrirEdicao(itemParaLancamento(item, tipo));
  }

  return {
    hoje,
    larga,
    periodo,
    hrefsTipos: urlsDosTipos(periodo),
    adiantar,
    setPeriodo,
    ordem,
    setOrdem: (valor: OrdemLista) => {
      salvarOrdem(valor);
      voltarParaPrimeira();
    },
    busca,
    setBusca: (valor: string) => {
      salvarBusca(valor.slice(0, 200));
      voltarParaPrimeira();
    },
    filtroStatus,
    setFiltroStatus: (valor: FiltroStatusLancamento) => {
      salvarStatus(valor);
      voltarParaPrimeira();
    },
    filtroCategoria,
    setFiltroCategoria,
    verAtrasadas,
    setVerAtrasadas: (valor: boolean) => {
      salvarVerAtrasadas(valor);
      voltarParaPrimeira();
    },
    limparFiltros,
    temFiltro,
    categorias,
    page: paginacao.page,
    pageSize,
    setPageSize: (valor: number) => {
      salvarPageSize(valor);
      voltarParaPrimeira();
    },
    totalPaginas,
    irParaPagina,
    verMais,
    itens,
    grupos,
    resumo,
    carregando: isLoading || carregando,
    erro,
    recarregar,
    abrirNova: () => abrirNovo(tipo),
    dicas,
    editar,
    baixar,
    excluir,
  };
}
