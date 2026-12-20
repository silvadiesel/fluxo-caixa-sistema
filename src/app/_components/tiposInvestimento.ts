import type { LucideIcon } from "lucide-react";
import { ChartCandlestick, Landmark, PiggyBank, TrendingUp, Umbrella, Wallet } from "lucide-react";
import type { TipoInvestimento } from "@/lib/types/investimento.types";

/** Na ordem da grade do modal. */
export const TIPOS: { tipo: TipoInvestimento; nome: string; Icone: LucideIcon }[] = [
    { tipo: "cofrinho", nome: "Cofrinho", Icone: PiggyBank },
    { tipo: "poupanca", nome: "Poupança", Icone: Landmark },
    { tipo: "renda_fixa", nome: "Renda fixa", Icone: TrendingUp },
    { tipo: "acoes_fundos", nome: "Ações e fundos", Icone: ChartCandlestick },
    { tipo: "previdencia", nome: "Previdência", Icone: Umbrella },
    { tipo: "outro", nome: "Outro", Icone: Wallet },
];

export function tipoInvestimento(tipo: TipoInvestimento) {
    return TIPOS.find((t) => t.tipo === tipo) ?? TIPOS[TIPOS.length - 1];
}
