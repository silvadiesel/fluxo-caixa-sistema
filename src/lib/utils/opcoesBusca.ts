import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { ItemResumo } from "@/lib/types/resumo.types";
import { destinoDoItem, destinoVerTodas } from "@/lib/utils/filtrosUrl";
import { semAcento, textosDoTipo } from "@/lib/utils/lancamento";
import { mesCurto, moeda } from "@/lib/utils/resumoUtils";
import type { IconeTela, Tela } from "@/lib/utils/telas";

export type IconeOpcao = IconeTela | "novo";

export interface OpcaoBusca {
    /** Identifica a opção para o cmdk; único na paleta inteira. */
    valor: string;
    titulo: string;
    detalhe?: string;
    dinheiro?: string;
    icone: IconeOpcao;
    /** Fundo do ícone dos lançamentos (lima na receita, coral na despesa). */
    tipo?: TipoLancamento;
    destacar: boolean;
    escolher(): void;
}

export interface GrupoOpcoes {
    titulo: string;
    opcoes: OpcaoBusca[];
}

/** Fecha a busca e navega para `href`. */
export type Ir = (href: string) => () => void;

export const casa = (texto: string, termo: string) => semAcento(texto).includes(semAcento(termo));

function dataCurta(data: string, anoAtual: number) {
    const [ano, , dia] = data.split("-");
    const base = `${dia} ${mesCurto(data)}`;
    return Number(ano) === anoAtual ? base : `${base} ${ano}`;
}

function rotuloStatus(item: ItemResumo) {
    if (item.status === "pago") return textosDoTipo(item.tipo).pago.toLowerCase();
    return item.status;
}

/** "14 dez · Contas fixas · pendente"; o ano só aparece fora do ano corrente. */
export const detalheDoItem = (item: ItemResumo, anoAtual: number) =>
    `${dataCurta(item.data, anoAtual)} · ${item.categoria} · ${rotuloStatus(item)}`;

export const dinheiroDoItem = (item: ItemResumo) => `${item.tipo === "receita" ? "+" : "−"} ${moeda(item.valor)}`;

const nomeDaLista = (tipo: TipoLancamento) => (tipo === "receita" ? "Receitas" : "Despesas");

/** "Despesas · 7": o total vem do servidor, não da quantidade de itens mostrados. */
export const tituloDoTipo = (tipo: TipoLancamento, total: number) => `${nomeDaLista(tipo)} · ${total}`;

export function opcaoDoItem(
    item: ItemResumo,
    { grupo, anoAtual, carregando, ir }: { grupo: string; anoAtual: number; carregando: boolean; ir: Ir },
): OpcaoBusca {
    return {
        valor: `${grupo}-${item.tipo}-${item.id}`,
        titulo: item.descricao,
        detalhe: detalheDoItem(item, anoAtual),
        dinheiro: dinheiroDoItem(item),
        icone: item.tipo,
        tipo: item.tipo,
        destacar: true,
        // Enquanto o pedido do termo novo não volta, os itens na tela são do termo anterior.
        escolher: carregando ? () => {} : ir(destinoDoItem(item)),
    };
}

export function opcaoDaTela(tela: Tela, ir: Ir, detalhe?: string): OpcaoBusca {
    return {
        valor: `pagina-${tela.href}`,
        titulo: tela.nome,
        detalhe,
        icone: tela.icone,
        destacar: true,
        escolher: ir(tela.href),
    };
}

export function opcaoVerTodas(tipo: TipoLancamento, termo: string, anoAtual: number, ir: Ir): OpcaoBusca {
    return {
        valor: `todas-${tipo}`,
        titulo: `Ver todas as ${nomeDaLista(tipo).toLowerCase()} com “${termo}”`,
        detalhe: `abre ${nomeDaLista(tipo)} já filtrada`,
        icone: tipo,
        destacar: false,
        escolher: ir(destinoVerTodas(tipo, termo, anoAtual)),
    };
}
