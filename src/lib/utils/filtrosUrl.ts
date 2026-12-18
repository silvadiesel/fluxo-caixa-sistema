import type { StatusLancamento, TipoLancamento } from "@/lib/types/lancamento.types";
import type { ItemResumo } from "@/lib/types/resumo.types";
import type { Periodo } from "./periodo";

export interface FiltrosUrl {
    mes?: string;
    ano?: string;
    ate?: string;
    texto?: string;
    status?: StatusLancamento;
    /** Só as vencidas (despesa) ou atrasadas (receita), de qualquer mês. */
    atrasadas?: boolean;
}

const STATUS_VALIDOS: readonly StatusLancamento[] = ["pago", "pendente", "cancelado"];
const TEXTO_MAX = 200;

export function lerFiltrosUrl(p: URLSearchParams): FiltrosUrl {
    const filtros: FiltrosUrl = {};

    const mes = p.get("mes");
    if (mes === "todos") filtros.mes = mes;
    else if (mes && /^(0?[1-9]|1[0-2])$/.test(mes)) filtros.mes = String(Number(mes));

    const ano = p.get("ano");
    if (ano && /^\d{4}$/.test(ano)) filtros.ano = ano;

    const ate = p.get("ate");
    if (ate && /^\d{4}-(0[1-9]|1[0-2])$/.test(ate)) filtros.ate = ate;

    const texto = p.get("texto")?.trim();
    if (texto) filtros.texto = texto.slice(0, TEXTO_MAX);

    const status = p.get("status");
    if (STATUS_VALIDOS.includes(status as StatusLancamento)) {
        filtros.status = status as StatusLancamento;
    }

    if (p.get("atrasadas") === "1") filtros.atrasadas = true;

    return filtros;
}

export function urlDaLista(tipo: TipoLancamento, f: FiltrosUrl): string {
    const p = new URLSearchParams();
    if (f.mes) p.set("mes", f.mes);
    if (f.ano) p.set("ano", f.ano);
    if (f.ate) p.set("ate", f.ate);
    if (f.texto) p.set("texto", f.texto);
    if (f.status) p.set("status", f.status);
    if (f.atrasadas) p.set("atrasadas", "1");
    const query = p.toString();
    return query ? `/${tipo}?${query}` : `/${tipo}`;
}

/** Avisa a lista aberta para voltar aos filtros da URL em que ela já está. */
export const EVENTO_REAPLICAR_FILTROS = "filtros-da-url:reaplicar";

/**
 * Navegação da busca global. Se a tela já está em `href` (a pessoa tirou o filtro de Vencidas e escolheu Vencidas de
 * novo), o push não muda a URL e a lista não saberia: em vez dele, a lista recebe o aviso e reaplica os filtros da URL.
 */
export function irParaUrl(push: (href: string) => void, href: string) {
    const destino = new URL(href, window.location.href);
    if (destino.pathname === window.location.pathname && destino.search === window.location.search) {
        window.dispatchEvent(new Event(EVENTO_REAPLICAR_FILTROS));
        return;
    }
    push(href);
}

export function urlsDosTipos(periodo: Periodo): { despesa: string; receita: string } {
    const [ano, mes] = periodo.de.split("-");
    const filtros = {
        mes: String(Number(mes)),
        ano,
        ate: periodo.ate === periodo.de ? undefined : periodo.ate,
    };

    return { despesa: urlDaLista("despesa", filtros), receita: urlDaLista("receita", filtros) };
}

/** "Ver todas": o ano corrente inteiro, filtrado pelo termo da busca. */
export function destinoVerTodas(tipo: TipoLancamento, termo: string, ano: number): string {
    return urlDaLista(tipo, { mes: "todos", ano: String(ano), texto: termo });
}

/** Lista do tipo do lançamento, no mês dele e filtrada pela descrição. */
export function destinoDoItem(item: ItemResumo): string {
    return urlDaLista(item.tipo, {
        mes: String(Number(item.data.slice(5, 7))),
        ano: item.data.slice(0, 4),
        texto: item.descricao,
    });
}
