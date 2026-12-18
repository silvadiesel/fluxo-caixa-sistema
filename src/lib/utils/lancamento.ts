import dayjs from "@/lib/config/dayjs.config";
import type { Lancamento, StatusLancamento, TipoLancamento } from "@/lib/types/lancamento.types";

const TEXTOS = {
    receita: {
        nome: "receita",
        nomePlural: "receitas",
        baixada: "recebida",
        atraso: "atrasada",
        atrasoPlural: "atrasadas",
        excluida: "Receita excluída",
        novo: "Nova receita",
        editar: "Editar receita",
        adicionar: "Adicionar receita",
        pago: "Recebido",
        exemploDescricao: "Ex: Venda de produto, Prestação de serviço...",
        exemploObservacao: "Informações adicionais (opcional)",
        endpoint: "/api/receitaApi",
    },
    despesa: {
        nome: "despesa",
        nomePlural: "despesas",
        baixada: "paga",
        atraso: "vencida",
        atrasoPlural: "vencidas",
        excluida: "Despesa excluída",
        novo: "Nova despesa",
        editar: "Editar despesa",
        adicionar: "Adicionar despesa",
        pago: "Pago",
        exemploDescricao: "Ex: Conta de luz, Compra de peças...",
        exemploObservacao: "Informações adicionais sobre a despesa...",
        endpoint: "/api/despesaApi",
    },
} as const;

export function textosDoTipo<T extends TipoLancamento>(tipo: T): (typeof TEXTOS)[T] {
    return TEXTOS[tipo];
}

export function rotuloStatus(tipo: TipoLancamento, status: StatusLancamento): string {
    return { pago: textosDoTipo(tipo).pago, pendente: "Pendente", cancelado: "Cancelado" }[status];
}

export function parcelaDe(descricao: string): string | null {
    return descricao.match(/\((\d+\/\d+)\)$/)?.[1] ?? null;
}

export function detalheDoLancamento(lancamento: Lancamento, hoje: string): string {
    const { tipo, data, categoria, status, descricao } = lancamento;
    const dia = dayjs(data);
    const dataCurta = `${dia.date()} ${dia.format("MMMM").slice(0, 3)}`;
    const pendente = data < hoje ? (tipo === "receita" ? "Atrasada" : "Vencida") : "Pendente";
    const rotulo = { pago: textosDoTipo(tipo).pago, pendente, cancelado: "Cancelado" }[status];
    const parcela = parcelaDe(descricao);
    const detalhe = `${dataCurta} · ${categoria} · ${rotulo}`;
    return parcela ? `${detalhe} · parcela ${parcela}` : detalhe;
}

export function semAcento(texto: string): string {
    return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

// Campo em pt-BR: vírgula é o decimal e ponto é milhar ("1.500" = 1500). Exceção: sem vírgula,
// um único ponto com 1 ou 2 dígitos no fim é decimal ("45.90" = 45,9), como gravava o campo antigo.
export function lerValor(texto: string): number {
    const limpo = texto.trim();
    if (!limpo) return NaN;
    if (/^[^.,]*\.\d{1,2}$/.test(limpo)) return Number(limpo);
    return Number(limpo.replace(/\./g, "").replace(",", "."));
}

export function formatarValor(valor: number): string {
    return valor.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Divide `texto` em antes, trecho que casa com `termo` sem acento nem caixa, e depois; null se não casa. */
export function partirNoTermo(texto: string, termo: string): [string, string, string] | null {
    const alvo = semAcento(termo.trim());
    if (!alvo) return null;

    // `semAcento` muda o comprimento ("ç" em NFD vira dois caracteres e perde um), então
    // guardamos de que posição do texto original veio cada caractere normalizado.
    let normal = "";
    const origem: number[] = [];
    let posicao = 0;
    for (const caractere of texto) {
        const n = semAcento(caractere);
        normal += n;
        for (let i = 0; i < n.length; i++) origem.push(posicao);
        posicao += caractere.length;
    }
    origem.push(texto.length);

    const inicio = normal.indexOf(alvo);
    if (inicio < 0) return null;
    const de = origem[inicio];
    const ate = origem[inicio + alvo.length];
    return [texto.slice(0, de), texto.slice(de, ate), texto.slice(ate)];
}
