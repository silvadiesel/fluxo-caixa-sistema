import { useCallback, useState } from "react";
import dayjs from "@/lib/config/dayjs.config";
import { useAuth } from "@/lib/hooks/useAuth";
import { useCategorias } from "@/lib/hooks/useCategorias";
import { useFiltrosDaUrl } from "@/lib/hooks/useFiltrosDaUrl";
import { useLancamento } from "@/lib/hooks/useLancamento";
import { useTelaLarga } from "@/lib/hooks/useTelaLarga";
import type { OrdemLista } from "@/lib/types/receitaLista.types";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { limitesDoPeriodo } from "@/lib/utils/periodo";
import { qs } from "@/lib/utils/queryUtils";
import { useReceitaAcoes } from "./useReceitaAcoes";
import { useReceitaDados, type PaginacaoReceitas } from "./useReceitaDados";
import { agruparLista, apiToUiStatus, uiToApiStatus, type StatusUI } from "./utils";

const primeiraPagina = { inicio: 1, page: 1 };

export function useReceita() {
  const hoje = dayjs().format("YYYY-MM-DD");
  const larga = useTelaLarga();
  const { user, isLoading } = useAuth();
  const usuarioId = isLoading ? undefined : user?.id;
  const { abrirNovo, abrirEdicao, versao } = useLancamento();
  const { categorias } = useCategorias({ natureza: "receita", usuarioId });

  const [paginacao, setPaginacao] = useState<PaginacaoReceitas>(primeiraPagina);
  const [pageSize, salvarPageSize] = useState(10);
  const [ordem, salvarOrdem] = useState<OrdemLista>("hoje");
  const [verAtrasadas, salvarVerAtrasadas] = useState(false);
  const voltarParaPrimeira = () => setPaginacao(primeiraPagina);
  const {
    periodo, setPeriodo,
    busca, setBusca: salvarBusca, debouncedBusca,
    filtroStatus, setFiltroStatus: salvarStatus,
    filtroCategoria, setFiltroCategoria: salvarCategoria,
  } = useFiltrosDaUrl<StatusUI>(
    (status) => status ? apiToUiStatus[status] : "todos",
    voltarParaPrimeira,
  );

  const filtros = qs({
    ...limitesDoPeriodo(periodo.de, periodo.ate),
    hoje,
    texto: debouncedBusca,
    status: filtroStatus === "todos" ? undefined : uiToApiStatus[filtroStatus],
    categoria: filtroCategoria === "todas" ? undefined : filtroCategoria,
    atrasadas: verAtrasadas ? "1" : undefined,
  });
  const temFiltro = Boolean(busca.trim()) || filtroStatus !== "todos" ||
    filtroCategoria !== "todas" || verAtrasadas;

  const ajustarPagina = useCallback((page: number) => {
    setPaginacao(({ inicio }) => ({ inicio: Math.min(inicio, page), page }));
  }, []);
  const { itens, dias, resumo, carregando, erro, recarregar, totalPaginas } = useReceitaDados({
    usuarioId, versao, filtros, ordem, pageSize, paginacao, ajustarPagina,
  });
  const { receber, excluir } = useReceitaAcoes(recarregar);
  const grupos = agruparLista(itens, dias, hoje, ordem);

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

  function editar(r: ReceitaDadosUI) {
    abrirEdicao({
      id: r.id,
      tipo: "receita",
      descricao: r.descricao,
      categoria: r.categoria,
      valor: r.valor,
      data: r.data,
      status: uiToApiStatus[r.status],
      observacoes: r.observacoes ?? null,
    });
  }

  return {
    hoje,
    larga,
    periodo,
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
    setFiltroStatus: (valor: StatusUI) => {
      salvarStatus(valor);
      voltarParaPrimeira();
    },
    filtroCategoria,
    setFiltroCategoria: (valor: string) => {
      salvarCategoria(valor);
      voltarParaPrimeira();
    },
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
    abrirNova: () => abrirNovo("receita"),
    editar,
    receber,
    excluir,
  };
}
