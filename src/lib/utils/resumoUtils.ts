import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { ItemResumo, Pendentes } from "@/lib/types/resumo.types";
import { formatarValor } from "@/lib/utils/lancamento";

const MESES = [
    "janeiro",
    "fevereiro",
    "março",
    "abril",
    "maio",
    "junho",
    "julho",
    "agosto",
    "setembro",
    "outubro",
    "novembro",
    "dezembro",
];

const UM_DIA = 24 * 60 * 60 * 1000;

function partes(data: string): [number, number, number] {
    const [ano, mes, dia = 1] = data.split("-").map(Number);
    return [ano, mes, dia];
}

/** Os `n` meses que terminam em `mes` (inclusive), do mais antigo ao mais novo. */
export function mesesAnteriores(mes: string, n: number): string[] {
    const [ano, numero] = partes(mes);
    return Array.from({ length: n }, (_, i) => {
        const indice = ano * 12 + (numero - 1) - (n - 1 - i);
        return `${Math.floor(indice / 12)}-${String((indice % 12) + 1).padStart(2, "0")}`;
    });
}

export function variacaoPercentual(atual: number, anterior: number): number | null {
    if (anterior === 0) return null;
    return Math.round(((atual - anterior) / anterior) * 100);
}

// Date.UTC evita que o horário de verão desloque a conta em uma hora.
export function diasAte(data: string, hoje: string): number {
    const [a1, m1, d1] = partes(data);
    const [a2, m2, d2] = partes(hoje);
    return Math.round((Date.UTC(a1, m1 - 1, d1) - Date.UTC(a2, m2 - 1, d2)) / UM_DIA);
}

export function nomeDoMes(data: string): string {
    return MESES[partes(data)[1] - 1];
}

export function mesCurto(data: string): string {
    return nomeDoMes(data).slice(0, 3);
}

export function rotuloQuando(data: string, hoje: string): string {
    const dias = diasAte(data, hoje);
    if (dias === 0) return "Hoje";
    if (dias === -1) return "Ontem";
    return `${partes(data)[2]} ${mesCurto(data)}`;
}

export function centavos(valor: number): number {
    return Math.round(valor * 100) / 100;
}

/**
 * "R$ 1.234,56", com "−" quando negativo e "—" enquanto não há valor. O espaço depois do "R$"
 * é não separável ( ) para o valor nunca quebrar de linha, também em `moedaInteira`.
 */
export function moeda(valor: number | undefined): string {
    if (valor === undefined || Number.isNaN(valor)) return "—";
    return `${valor < 0 ? "−" : ""}R$ ${formatarValor(Math.abs(valor))}`;
}

/** "R$ 12.400": reais arredondados, sem centavos, para os cartões estreitos do celular. */
export function moedaInteira(valor: number | undefined): string {
    if (valor === undefined || Number.isNaN(valor)) return "—";
    const reais = Math.round(Math.abs(valor));
    return `${valor < 0 && reais > 0 ? "−" : ""}R$ ${reais.toLocaleString("pt-BR")}`;
}

/** "+ R$ 1.500,00" na receita e "− R$ 1.500,00" na despesa. */
export const dinheiroDoItem = (item: ItemResumo) => `${item.tipo === "receita" ? "+" : "−"} ${moeda(item.valor)}`;

/** Iniciais do círculo do usuário: a primeira e a última palavra ("Ana Paula Lima" → "AL"), ou só a primeira com `quantidade` 1. */
export function iniciais(nome: string, quantidade: 1 | 2 = 2): string {
    const palavras = nome.trim().split(/\s+/).filter(Boolean);
    if (palavras.length === 0) return "U";
    const escolhidas = quantidade === 1 || palavras.length === 1 ? [palavras[0]] : [palavras[0], palavras[palavras.length - 1]];
    return escolhidas.map((p) => p.charAt(0).toUpperCase()).join("");
}

export function plural(quantidade: number, singular: string, varios: string): string {
    return `${quantidade} ${quantidade === 1 ? singular : varios}`;
}

/** "5 receitas pendentes"; nas despesas, acrescenta quantas já venceram ("7 despesas pendentes · 1 vencida"). */
export function textoPendentes(tipo: TipoLancamento, { quantidade, emAtraso }: Pendentes): string {
    if (tipo === "receita") return plural(quantidade, "receita pendente", "receitas pendentes");
    const texto = plural(quantidade, "despesa pendente", "despesas pendentes");
    return emAtraso > 0 ? `${texto} · ${plural(emAtraso, "vencida", "vencidas")}` : texto;
}
