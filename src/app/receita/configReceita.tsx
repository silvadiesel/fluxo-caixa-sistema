import type { ItemLista, ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import { rotuloStatus } from "@/lib/utils/lancamento";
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
