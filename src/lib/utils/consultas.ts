import { queryOptions } from "@tanstack/react-query";
import dayjs from "@/lib/config/dayjs.config";
import { getQueryClient } from "@/lib/config/queryClient";
import type { Categoria } from "@/lib/hooks/useCategorias";
import type { CalendarioResposta } from "@/lib/types/calendario.types";
import type { DicasResposta } from "@/lib/types/dicas.types";
import type { InvestimentosResposta } from "@/lib/types/investimento.types";
import type { StatusLancamento, TipoLancamento } from "@/lib/types/lancamento.types";
import type { ListaLancamentosResposta, OrdemLista, ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import type { RelatorioPayload } from "@/lib/types/relatorio.types";
import type { ResumoTelaInicial } from "@/lib/types/resumo.types";
import { intervaloDaVisao } from "@/app/calendario/calendarioUtils";
import { lerFiltrosUrl } from "@/lib/utils/filtrosUrl";
import { textosDoTipo } from "@/lib/utils/lancamento";
import { limitesDoPeriodo, periodoDaUrl, type Periodo } from "@/lib/utils/periodo";
import { qs } from "@/lib/utils/queryUtils";

/**
 * Chave e busca de cada consulta das telas. A tela e o prefetch do menu usam as mesmas funções,
 * para o hover guardar no cache exatamente o que a tela vai pedir.
 */

async function lerJson<T>(resposta: Response, rota: string): Promise<T> {
    if (!resposta.ok) throw new Error(`GET ${rota} ${resposta.status}`);
    return resposta.json();
}

export const consultaResumoInicio = (usuarioId: number | undefined, hoje: string) =>
    queryOptions({
        queryKey: ["resumo", usuarioId, hoje],
        queryFn: async () =>
            (await lerJson<{ data: ResumoTelaInicial }>(await fetch(`/api/resumo?hoje=${hoje}`), "/api/resumo")).data,
        enabled: Boolean(usuarioId),
    });

export const consultaInvestimentos = (usuarioId: number | undefined) =>
    queryOptions({
        queryKey: ["investimentos", usuarioId],
        queryFn: async () =>
            (await lerJson<{ data: InvestimentosResposta }>(await fetch("/api/investimentoApi", { cache: "no-store" }), "/api/investimentoApi")).data,
        enabled: Boolean(usuarioId),
    });

/** Os filtros da lista de Receitas ou Despesas, na query string que a API recebe. */
export function filtrosDaLista(f: {
    periodo: Periodo;
    hoje: string;
    texto?: string;
    status?: StatusLancamento;
    categoria?: string;
    atrasadas?: boolean;
}) {
    return qs({
        ...limitesDoPeriodo(f.periodo.de, f.periodo.ate),
        hoje: f.hoje,
        texto: f.texto,
        status: f.status,
        categoria: f.categoria,
        atrasadas: f.atrasadas ? "1" : undefined,
    });
}

type ConsultaLista = { tipo: TipoLancamento; usuarioId: number | undefined; filtros: string };

export const consultaPaginaLancamentos = (
    { tipo, usuarioId, filtros }: ConsultaLista,
    ordem: OrdemLista,
    pageSize: number,
    page: number,
) =>
    queryOptions({
        queryKey: ["lancamentos", tipo, usuarioId, filtros, "pagina", ordem, pageSize, page],
        queryFn: async () => {
            const { endpoint } = textosDoTipo(tipo);
            const url = `${endpoint}?${filtros}&${qs({ ordem, page, pageSize })}`;
            return lerJson<ListaLancamentosResposta>(await fetch(url, { cache: "no-store" }), endpoint);
        },
        enabled: Boolean(usuarioId),
    });

export const consultaResumoLancamentos = ({ tipo, usuarioId, filtros }: ConsultaLista) =>
    queryOptions({
        queryKey: ["lancamentos", tipo, usuarioId, filtros, "resumo"],
        queryFn: async () => {
            const rota = `${textosDoTipo(tipo).endpoint}/resumo`;
            return (await lerJson<{ data: ResumoLancamentos }>(await fetch(`${rota}?${filtros}`, { cache: "no-store" }), rota)).data;
        },
        enabled: Boolean(usuarioId),
    });

export const consultaDicas = (tipo: TipoLancamento, usuarioId: number | undefined, hoje: string) =>
    queryOptions({
        queryKey: ["lancamentos", tipo, usuarioId, "dicas", hoje],
        queryFn: async () => {
            const rota = `${textosDoTipo(tipo).endpoint}/dicas`;
            return (await lerJson<{ data: DicasResposta }>(await fetch(`${rota}?hoje=${hoje}`, { cache: "no-store" }), rota)).data;
        },
        enabled: Boolean(usuarioId),
    });

export type OpcoesCategorias = {
    natureza?: "despesa" | "receita";
    usuarioId?: number;
    incluirInativas?: boolean;
    incluirUso?: boolean;
};

export const consultaCategorias = ({ natureza, usuarioId, incluirInativas = false, incluirUso = false }: OpcoesCategorias) =>
    queryOptions({
        queryKey: ["categorias", usuarioId, natureza, incluirInativas, incluirUso],
        queryFn: async () => {
            const params = new URLSearchParams({ usuarioId: String(usuarioId) });
            if (natureza) params.append("natureza", natureza);
            if (incluirInativas) params.append("incluirInativas", "true");
            if (incluirUso) params.append("incluirUso", "true");
            const resposta = await fetch(`/api/categoriaApi?${params.toString()}`);
            if (!resposta.ok) throw new Error("Erro ao carregar categorias");
            const json = await resposta.json();
            return (json.data || []) as Categoria[];
        },
        enabled: Boolean(usuarioId),
    });

export const consultaCalendario = (usuarioId: number | undefined, url: string) =>
    queryOptions({
        queryKey: ["calendario", usuarioId, url],
        queryFn: async () =>
            (await lerJson<{ data: CalendarioResposta }>(await fetch(url, { cache: "no-store" }), "/api/calendario")).data,
        enabled: Boolean(usuarioId),
    });

export const urlDoCalendario = (inicio: string, fim: string, hoje: string) =>
    `/api/calendario?inicio=${inicio}&fim=${fim}&hoje=${hoje}`;

export const consultaRelatorio = (usuarioId: number | undefined, dataInicial: string, dataFinal: string) =>
    queryOptions({
        queryKey: ["relatorio", usuarioId, dataInicial, dataFinal],
        queryFn: async () => {
            const resposta = await fetch(`/api/relatorio?${new URLSearchParams({ dataInicial, dataFinal })}`, {
                cache: "no-store",
            });
            return lerJson<Omit<RelatorioPayload, "periodo">>(resposta, "/api/relatorio");
        },
        enabled: Boolean(usuarioId),
    });

/** O primeiro mês do relatório: o mês atual inteiro. */
export function mesAtualDoRelatorio() {
    const hoje = dayjs();
    return {
        tipo: "mes-atual" as const,
        dataInicial: hoje.startOf("month").format("YYYY-MM-DD"),
        dataFinal: hoje.endOf("month").format("YYYY-MM-DD"),
    };
}

/** Busca, no hover, toque ou foco de um link, o que a tela de `href` pede ao abrir (com os filtros da URL). */
export async function prefetchTela(href: string, usuarioId: number | undefined) {
    if (!usuarioId) return;
    const pedidos: Promise<void>[] = [];
    const client = getQueryClient();
    const hoje = dayjs().format("YYYY-MM-DD");
    const [rota, busca = ""] = href.split("?");

    if (rota === "/") pedidos.push(client.prefetchQuery(consultaResumoInicio(usuarioId, hoje)));

    if (rota === "/receita" || rota === "/despesa") {
        const tipo: TipoLancamento = rota === "/receita" ? "receita" : "despesa";
        const f = lerFiltrosUrl(new URLSearchParams(busca));
        const filtros = filtrosDaLista({ periodo: periodoDaUrl(f, hoje), hoje, texto: f.texto, status: f.status, atrasadas: f.atrasadas });
        const lista = { tipo, usuarioId, filtros };
        pedidos.push(client.prefetchQuery(consultaPaginaLancamentos(lista, "hoje", 10, 1)));
        pedidos.push(client.prefetchQuery(consultaResumoLancamentos(lista)));
        pedidos.push(client.prefetchQuery(consultaCategorias({ natureza: tipo, usuarioId })));
    }

    if (rota === "/calendario") {
        const { inicio, fim } = intervaloDaVisao("mes", hoje);
        pedidos.push(client.prefetchQuery(consultaCalendario(usuarioId, urlDoCalendario(inicio, fim, hoje))));
    }

    if (rota === "/relatorio") {
        const { dataInicial, dataFinal } = mesAtualDoRelatorio();
        pedidos.push(client.prefetchQuery(consultaRelatorio(usuarioId, dataInicial, dataFinal)));
    }

    if (rota === "/configuracao") {
        for (const natureza of ["despesa", "receita"] as const) {
            pedidos.push(client.prefetchQuery(consultaCategorias({ natureza, usuarioId, incluirInativas: true, incluirUso: true })));
        }
    }
    await Promise.all(pedidos);
}
