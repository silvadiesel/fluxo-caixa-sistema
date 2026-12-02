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
