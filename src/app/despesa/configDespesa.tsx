import { ArrowDownRight } from "lucide-react";
import { EntryBadge } from "@/components/lancamento/lista/EntryBadge";
import { StatusPill } from "@/components/lancamento/lista/StatusPill";
import type { ItemLista, ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import dayjs from "@/lib/config/dayjs.config";
import { rotuloStatus } from "@/lib/utils/lancamento";
import { contagemAtrasadas, textoAtrasadas, type LinhaLancamento } from "@/lib/utils/listaLancamentos";
import { mesVizinho, type Periodo } from "@/lib/utils/periodo";
import { moeda, nomeDoMes, plural } from "@/lib/utils/resumoUtils";

export const listaDespesas = {
    titulo: "Despesas",
    rotuloNovo: "+ Nova despesa",
    classeDicas: "bg-pendente text-primary hover:bg-pendente",
    rotuloLista: "Lista de despesas",
    nomes: ["despesa", "despesas"] satisfies [string, string],
    sinal: "−" as const,
    textoVazio: "Nenhuma despesa neste período.",
    textoFiltro: "Nenhuma despesa com esses filtros.",
    textoErro: "Não foi possível carregar",
    rotuloPaginacao: "Paginação das despesas",
    nomesEncontradas: ["despesa encontrada", "despesas encontradas"] satisfies [string, string],
};

export function filtrosDasDespesas(contagem?: ResumoLancamentos["contagem"]) {
    return {
        rotulo: "Filtros de despesas",
        rotuloFiltroAtraso: "Vencidas ✕",
        classeFiltroAtraso: "bg-pendente text-primary hover:bg-atrasada",
        statusOpcoes: [
            { valor: "todos" as const, rotulo: "Todos", quantidade: contagem?.todos },
            { valor: "pago" as const, rotulo: rotuloStatus("despesa", "pago"), quantidade: contagem?.pago },
            { valor: "pendente" as const, rotulo: "Pendente", quantidade: contagem?.pendente },
            { valor: "cancelado" as const, rotulo: "Cancelado" },
        ],
    };
}

const icone = <ArrowDownRight aria-hidden className="size-4.5" />;
const iconeClassName = "bg-coral";
const valorComSinal = (valor: number) => `− ${moeda(valor)}`;

export function opcoesBaixaDespesa(despesa: ItemLista) {
    return {
        titulo: "Marcar como paga?",
        subtitulo: "Confira a data do pagamento.",
        rotuloData: "Paga em",
        textoConfirmar: "Sim, paguei",
        icone,
        iconeClassName,
        valor: valorComSinal(despesa.valor),
    };
}

const coresStatus = {
    pago: "bg-lima text-lime-800",
    pendente: "bg-pendente text-[#7a5a00]",
    vencida: "bg-coral text-orange-800",
    cancelado: "bg-background text-muted-foreground",
};

export const acoesLinhaDespesa = {
    pagar: "Paguei",
    editar: "Editar",
    excluir: "Excluir",
    classePagar: "cursor-pointer rounded-full bg-lima text-xs font-extrabold text-lime-800 hover:bg-lima-forte",
    classeIcone: "cursor-pointer rounded-full bg-background text-muted-foreground hover:bg-border",
};

export function opcoesLinhaDespesa({ item, titulo, parcela, atrasada, mesDoAtraso }: LinhaLancamento) {
    return {
        icone,
        iconeClassName: item.status === "cancelado" ? "bg-border text-muted-foreground" : iconeClassName,
        titulo,
        tituloCompleto: item.descricao,
        selos: <>
            {parcela && <EntryBadge className="shrink-0">parcela {parcela}</EntryBadge>}
            <EntryBadge tituloCompleto={item.categoria} className="max-w-40 shrink-0">{item.categoria}</EntryBadge>
        </>,
        observacao: item.observacoes,
        status: <StatusPill className={coresStatus[atrasada ? "vencida" : item.status]}>
            {atrasada ? "Vencida" : rotuloStatus("despesa", item.status)}{mesDoAtraso && ` · ${mesDoAtraso}`}
        </StatusPill>,
        valor: valorComSinal(item.valor),
    };
}

export function opcoesTotalDespesa(umMes: boolean, dados?: ResumoLancamentos["periodo"]) {
    return {
        className: "bg-coral",
        titulo: umMes ? "Despesas do mês" : "Despesas do período",
        rotulos: ["Já pago", "Ainda a pagar"] satisfies [string, string],
        classesBarra: ["bg-primary/85", "bg-white/75"] satisfies [string, string],
        children: dados && (
            <p className="mt-3 border-t-2 border-dashed border-primary/14 pt-2.5 text-[12.5px] font-bold">
                {plural(dados.quantidade, ...listaDespesas.nomes)} · Média por despesa{" "}
                <b className="font-titulo text-sm whitespace-nowrap tabular-nums">{moeda(dados.media)}</b>
            </p>
        ),
    };
}

export function opcoesCategoriasDespesa(periodo: Periodo, umMes: boolean, maiorCategoria?: string) {
    return {
        titulo: "Despesas por categoria",
        classeBarra: "bg-coral-forte",
        nota: <>
            Categoria com maior despesa: <span title={maiorCategoria} className="inline-block max-w-full truncate align-bottom">{maiorCategoria}</span>.
            {" "}A seta compara com {umMes ? nomeDoMes(mesVizinho(periodo, -1).de) : "o período anterior"}.
            {" "}Clicar numa categoria filtra a lista.
        </>,
    };
}

export function opcoesComparacaoDespesa(umMes: boolean) {
    return {
        titulo: umMes ? "Comparação com o mês anterior" : "Comparação com o período anterior",
        classesBarra: { atual: "bg-coral-forte", outras: "bg-coral/55" },
        rotuloBarras: "Pago nos últimos seis meses",
        classeSelo(diferenca: number) {
            if (diferenca > 0) return "bg-coral text-orange-800";
            if (diferenca < 0) return "bg-lima text-lime-800";
            return "bg-background text-muted-foreground";
        },
    };
}

export const tendenciaCategoriaDespesa = {
    sobe: { seta: "▲", classe: "bg-coral text-orange-800" },
    cai: { seta: "▼", classe: "bg-lima text-lime-800" },
    igual: "igual",
    semAnterior: "—",
    classeSelo: "rounded-full px-2 py-0.5 text-center text-[11px] font-extrabold whitespace-nowrap",
};

export function opcoesAvisoDespesa(vencidas: ResumoLancamentos["atrasadas"], proximos7: ResumoLancamentos["proximos7"]) {
    return {
        rotulo: "Despesas vencidas",
        rotuloBotao: "Ver vencidas",
        className: "bg-pendente",
        iconeClassName: "text-pendente",
        children: <>
            {textoAtrasadas(vencidas, listaDespesas.nomes, ["vencida", "vencidas"])}
            <span className="font-titulo font-extrabold whitespace-nowrap tabular-nums"> · {moeda(vencidas.valor)}</span>
            {proximos7.quantidade > 0 && (
                <span className="font-semibold">
                    {" · e "}{plural(proximos7.quantidade, "vence", "vencem")} nos próximos 7 dias ·{" "}
                    <span className="whitespace-nowrap tabular-nums">{moeda(proximos7.valor)}</span>
                </span>
            )}
        </>,
    };
}

export const despesasCelular = {
    tituloMes: "Saídas do mês",
    tituloPeriodo: "Saídas do período",
    rotulosTotal: { pago: "Pago", pendente: "A pagar" },
    classesBarra: { pago: "bg-coral-forte", pendente: "bg-coral" },
    rotuloAviso: "Despesas vencidas",
    textoFiltro: "Nenhum lançamento com esses filtros.",
    textoAviso: (quantidade: number) =>
        contagemAtrasadas(quantidade, listaDespesas.nomes, ["vencida", "vencidas"]),
};

export function maiorImpactoDespesa(maior?: ResumoLancamentos["porCategoria"][number]) {
    if (!maior) return null;
    return (
        <p className="mt-2.5 flex items-baseline gap-1 border-t border-divisoria pt-2.5 text-xs font-semibold">
            <span className="shrink-0 text-muted-foreground">Maior impacto:</span>{" "}
            <b title={maior.categoria} className="min-w-0 truncate">{maior.categoria}</b>{" "}
            <b className="shrink-0 whitespace-nowrap tabular-nums">· {moeda(maior.valor)}</b>
        </p>
    );
}

export function filtrosDasDespesasCelular(contagem?: ResumoLancamentos["contagem"]) {
    const { statusOpcoes: [todos, pago, pendente, cancelado], rotuloFiltroAtraso } = filtrosDasDespesas(contagem);
    return { statusOpcoes: [todos, pendente, pago, cancelado], rotuloFiltroAtraso };
}

export function linhaDespesaCelular({ item, atrasada, mesDoAtraso, podeBaixar }: LinhaLancamento) {
    const { descricao, status, categoria, valor } = item;
    return {
        circulo: {
            estado: atrasada ? "atrasada" as const : status,
            classeAtrasada: "border-2 border-coral-forte bg-coral",
            className: status === "pago" ? "bg-lima-forte" : "bg-divisoria",
            rotulo: podeBaixar ? `Pagar ${descricao}` : rotuloStatus("despesa", status),
        },
        detalhe: atrasada ? `${categoria} · vencida${mesDoAtraso ? ` de ${mesDoAtraso}` : ""}` : categoria,
        classeDetalhe: atrasada ? "text-[#c2412d]" : undefined,
        valor: moeda(valor),
    };
}

export function detalhesDespesaCelular({ item, atrasada, podeBaixar }: LinhaLancamento) {
    return {
        rotuloTipo: "Despesa",
        titulo: item.descricao,
        valor: moeda(item.valor),
        observacao: item.observacoes,
        campos: [
            { rotulo: "Categoria", valor: item.categoria },
            { rotulo: "Vencimento", valor: dayjs(item.data).format("DD/MM/YYYY"), classeValor: "tabular-nums" },
        ],
        status: (
            <dd>
                <StatusPill className={coresStatus[atrasada ? "vencida" : item.status]}>
                    {atrasada ? "Vencida" : rotuloStatus("despesa", item.status)}
                </StatusPill>
            </dd>
        ),
        rotuloBaixa: podeBaixar ? acoesLinhaDespesa.pagar : undefined,
    };
}

export function opcoesBaixaDespesaCelular(despesa: ItemLista) {
    return { ...opcoesBaixaDespesa(despesa), valor: moeda(despesa.valor) };
}
