import type { TipoLancamento } from "@/lib/types/lancamento.types";

const TEXTOS = {
    receita: {
        novo: "Nova receita",
        editar: "Editar receita",
        adicionar: "Adicionar receita",
        pago: "Recebido",
        exemploDescricao: "Ex: Venda de produto, Prestação de serviço...",
        exemploObservacao: "Informações adicionais (opcional)",
        endpoint: "/api/receitaApi",
    },
    despesa: {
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

export function semAcento(texto: string): string {
    return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

// Campo em pt-BR: ponto é sempre separador de milhar e vírgula é o decimal ("1.500" = 1500).
export function lerValor(texto: string): number {
    const limpo = texto.trim();
    if (!limpo) return NaN;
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
