import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import dayjs from "@/lib/config/dayjs.config";
import type { StatusLancamento } from "@/lib/types/lancamento.types";
import { EVENTO_REAPLICAR_FILTROS, lerFiltrosUrl } from "@/lib/utils/filtrosUrl";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { periodoDaUrl, type Periodo } from "@/lib/utils/periodo";

/**
 * Filtros de período, busca, status, atraso e categoria das listas de Receitas e Despesas,
 * começando pelos valores da URL e acompanhando a URL quando ela muda com a tela aberta.
 */
export function useFiltrosDaUrl<S extends string>(
  statusDaTela: (status: StatusLancamento | undefined) => S,
  setPage: (page: number) => void
) {
  const searchParams = useSearchParams();
  const chaveUrl = searchParams.toString();
  const daUrl = lerFiltrosUrl(searchParams);
  const hoje = dayjs().format("YYYY-MM-DD");
  const datasUrl = {
    mes: daUrl.mes ?? String(Number(hoje.slice(5, 7))),
    ano: daUrl.ano ?? hoje.slice(0, 4),
    ate: daUrl.ate,
  };
  const textoUrl = daUrl.texto ?? "";
  const statusUrl = statusDaTela(daUrl.status);
  const atrasadasUrl = daUrl.atrasadas ?? false;

  const [filtroCategoria, setFiltroCategoria] = useState<string>("todas");
  const [filtroStatus, setFiltroStatus] = useState<S>(statusUrl);
  const [verAtrasadas, setVerAtrasadas] = useState(atrasadasUrl);
  const [datas, setDatas] = useState(datasUrl);
  const periodo = useMemo(() => periodoDaUrl(datas, hoje), [datas, hoje]);
  const [busca, setBusca] = useState<string>(textoUrl);
  const [debouncedBusca, aplicarBusca] = useDebounce(busca.trim());

  // A busca global pode trocar a URL com a tela já aberta: os filtros seguem a URL nova.
  // Quando ela leva para a URL atual, o aviso de `irParaUrl` faz os filtros voltarem aos da URL.
  // O texto da URL entra sem debounce, para o fetch não sair com o texto antigo.
  const [reaplicacoes, setReaplicacoes] = useState(0);
  useEffect(() => {
    const reaplicar = () => setReaplicacoes((n) => n + 1);
    window.addEventListener(EVENTO_REAPLICAR_FILTROS, reaplicar);
    return () => window.removeEventListener(EVENTO_REAPLICAR_FILTROS, reaplicar);
  }, []);
  const chaveFiltros = `${chaveUrl}#${reaplicacoes}`;
  const [urlAplicada, setUrlAplicada] = useState(chaveFiltros);
  if (chaveFiltros !== urlAplicada) {
    setUrlAplicada(chaveFiltros);
    setFiltroCategoria("todas");
    setFiltroStatus(statusUrl);
    setVerAtrasadas(atrasadasUrl);
    setDatas(datasUrl);
    setBusca(textoUrl);
    aplicarBusca(textoUrl);
    setPage(1);
  }

  function setPeriodo(p: Periodo) {
    setDatas({ mes: String(Number(p.de.slice(5, 7))), ano: p.de.slice(0, 4), ate: p.ate });
    setPage(1);
  }

  return {
    filtroCategoria,
    setFiltroCategoria,
    filtroStatus,
    setFiltroStatus,
    verAtrasadas,
    setVerAtrasadas,
    filtroMes: datas.mes,
    setFiltroMes: (mes: string) => setDatas((atual) => ({ ...atual, mes, ate: undefined })),
    filtroAno: datas.ano,
    setFiltroAno: (ano: string) => setDatas((atual) => ({ ...atual, ano, ate: undefined })),
    periodo,
    setPeriodo,
    busca,
    setBusca,
    debouncedBusca,
  };
}
