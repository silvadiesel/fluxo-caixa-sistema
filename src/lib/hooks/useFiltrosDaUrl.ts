import { useState } from "react";
import { useSearchParams } from "next/navigation";
import type { StatusLancamento } from "@/lib/types/lancamento.types";
import { lerFiltrosUrl } from "@/lib/utils/filtrosUrl";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { getCurrentYear, getDefaultMonthFilter } from "@/lib/utils/dateUtils";

/**
 * Filtros de mês, ano, busca, status e categoria das listas de Receitas e Despesas,
 * começando pelos valores da URL e acompanhando a URL quando ela muda com a tela aberta.
 */
export function useFiltrosDaUrl<S extends string>(
  statusDaTela: (status: StatusLancamento | undefined) => S,
  setPage: (page: number) => void
) {
  const searchParams = useSearchParams();
  const chaveUrl = searchParams.toString();
  const daUrl = lerFiltrosUrl(searchParams);
  const mesUrl = daUrl.mes ?? getDefaultMonthFilter();
  const anoUrl = daUrl.ano ?? getCurrentYear();
  const textoUrl = daUrl.texto ?? "";
  const statusUrl = statusDaTela(daUrl.status);

  const [filtroCategoria, setFiltroCategoria] = useState<string>("todas");
  const [filtroStatus, setFiltroStatus] = useState<S>(statusUrl);
  const [filtroMes, setFiltroMes] = useState<string>(mesUrl);
  const [filtroAno, setFiltroAno] = useState<string>(anoUrl);
  const [busca, setBusca] = useState<string>(textoUrl);
  const [debouncedBusca, aplicarBusca] = useDebounce(busca.trim());

  // A busca global pode trocar a URL com a tela já aberta: os filtros seguem a URL nova.
  // O texto da URL entra sem debounce, para o fetch não sair com o texto antigo.
  const [urlAplicada, setUrlAplicada] = useState(chaveUrl);
  if (chaveUrl !== urlAplicada) {
    setUrlAplicada(chaveUrl);
    setFiltroCategoria("todas");
    setFiltroStatus(statusUrl);
    setFiltroMes(mesUrl);
    setFiltroAno(anoUrl);
    setBusca(textoUrl);
    aplicarBusca(textoUrl);
    setPage(1);
  }

  return {
    filtroCategoria,
    setFiltroCategoria,
    filtroStatus,
    setFiltroStatus,
    filtroMes,
    setFiltroMes,
    filtroAno,
    setFiltroAno,
    busca,
    setBusca,
    debouncedBusca,
  };
}
