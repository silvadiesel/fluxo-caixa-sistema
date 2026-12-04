import type { ItemLista, ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import dayjs from "@/lib/config/dayjs.config";
import { cn } from "@/lib/utils";
import { rotuloStatus } from "@/lib/utils/lancamento";
import { contagemAtrasadas, type LinhaLancamento } from "@/lib/utils/listaLancamentos";
import { moeda } from "@/lib/utils/resumoUtils";
import { IncomeIcon } from "./_components/IncomeRow";

// Textos e classes que Receitas passa às peças compartilhadas de src/components/lancamento/lista.
export const listaReceitas = {
    titulo: "Receitas",
    rotuloNovo: "+ Nova receita",
    classeDicas: "bg-pendente text-primary hover:bg-pendente",
    rotuloLista: "Lista de receitas",
    nomes: ["receita", "receitas"] satisfies [string, string],
    sinal: "+" as const,
    textoVazio: "Nenhuma receita neste período.",
    textoFiltro: "Nenhuma receita com esses filtros.",
    rotuloPaginacao: "Paginação das receitas",
    nomesEncontradas: ["receita encontrada", "receitas encontradas"] satisfies [string, string],
};

export function filtrosDasReceitas(contagem?: ResumoLancamentos["contagem"]) {
    return {
        rotulo: "Filtros de receitas",
        rotuloFiltroAtraso: "Atrasadas ✕",
        classeFiltroAtraso: "bg-pendente text-primary hover:bg-atrasada",
        statusOpcoes: [
            { valor: "todos" as const, rotulo: "Todos", quantidade: contagem?.todos },
            { valor: "pago" as const, rotulo: rotuloStatus("receita", "pago"), quantidade: contagem?.pago },
            { valor: "pendente" as const, rotulo: "Pendente", quantidade: contagem?.pendente },
            { valor: "cancelado" as const, rotulo: "Cancelado" },
        ],
    };
}

export function opcoesBaixaReceita(receita: ItemLista) {
    return {
        titulo: "Marcar como recebida?",
        subtitulo: "Confira a data do recebimento.",
        rotuloData: "Recebida em",
        textoConfirmar: "Sim, recebi",
        icone: <IncomeIcon />,
        iconeClassName: "bg-lima",
        valor: `+ ${moeda(receita.valor)}`,
    };
}

export const receitasCelular = {
    tituloMes: "Entradas do mês",
    tituloPeriodo: "Entradas do período",
    rotulosTotal: { pago: "Recebido", pendente: "A receber" },
    classesBarra: { pago: "bg-lima-forte", pendente: "bg-lima" },
    rotuloAviso: "Receitas atrasadas",
    textoFiltro: "Nenhum lançamento com esses filtros.",
    textoAviso: (quantidade: number) =>
        contagemAtrasadas(quantidade, listaReceitas.nomes, ["atrasada", "atrasadas"]),
};

export function filtrosDasReceitasCelular(contagem?: ResumoLancamentos["contagem"]) {
    const { statusOpcoes: [todos, pago, pendente, cancelado], rotuloFiltroAtraso } = filtrosDasReceitas(contagem);
    return { statusOpcoes: [todos, pendente, pago, cancelado], rotuloFiltroAtraso };
}

export function linhaReceitaCelular({ item, atrasada, mesDoAtraso, podeBaixar }: LinhaLancamento) {
    const { descricao, status, categoria, valor } = item;
    return {
        detalhe: atrasada ? `${categoria} · atrasada${mesDoAtraso ? ` de ${mesDoAtraso}` : ""}` : categoria,
        valor: moeda(valor),
        circulo: {
            estado: atrasada ? "atrasada" as const : status,
            classeAtrasada: "bg-atrasada",
            className: status === "pago" ? "bg-lima-forte" : "bg-divisoria",
            rotulo: podeBaixar ? `Receber ${descricao}` : rotuloStatus("receita", status),
        },
    };
}

const coresStatusCelular = {
    pago: "bg-lima",
    pendente: "bg-pendente",
    cancelado: "bg-divisoria",
    atrasada: "bg-atrasada",
};

export function detalhesReceitaCelular({ item, atrasada, podeBaixar }: LinhaLancamento) {
    return {
        rotuloTipo: "Receita",
        titulo: item.descricao,
        valor: moeda(item.valor),
        observacao: item.observacoes,
        campos: [
            { rotulo: "Categoria", valor: item.categoria },
            { rotulo: "Data", valor: dayjs(item.data).format("DD/MM/YYYY"), classeValor: "tabular-nums" },
        ],
        status: (
            <dd className={cn("rounded-full px-2.5 py-0.5 text-xs", coresStatusCelular[atrasada ? "atrasada" : item.status])}>
                {atrasada ? "Atrasada" : rotuloStatus("receita", item.status)}
            </dd>
        ),
        rotuloBaixa: podeBaixar ? "Recebi" : undefined,
    };
}

export function opcoesBaixaReceitaCelular(receita: ItemLista) {
    return { ...opcoesBaixaReceita(receita), valor: moeda(receita.valor) };
}
