import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, Lock, PiggyBank } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Secao } from "../useConfiguracao";

type MenuConfiguracaoProps = {
    secao: Secao;
    quantidades: { despesa?: number; receita?: number };
    /** Sem valor (ainda carregando), o item fica sem a pílula. */
    investimentosAtivo?: boolean;
    onAbrir(secao: Secao): void;
};

// Em linha (abaixo de 1280px) os rótulos de grupo somem; os itens continuam com o nome da seção.
const rotuloCls = "hidden px-3.5 pt-2 pb-1 text-[11.5px] font-extrabold tracking-[0.07em] uppercase opacity-70 xl:block";

export function MenuConfiguracao({ secao, quantidades, investimentosAtivo, onAbrir }: MenuConfiguracaoProps) {
    const aberta = (valor: Secao) => secao === valor;
    const item = (valor: Secao, nome: string, Icone: LucideIcon, quantidade?: number, extra?: ReactNode) => (
        <button type="button" aria-current={secao === valor ? "page" : undefined} onClick={() => onAbrir(valor)}
            className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-[14px] px-3.5 py-2.75 text-left text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring xl:w-full",
                secao === valor ? "bg-primary text-primary-foreground" : "text-[#55607a] hover:bg-background",
            )}>
            <Icone aria-hidden className="size-4.5 shrink-0" />
            {nome}
            {quantidade !== undefined && <> <span className="text-xs tabular-nums opacity-70 xl:ml-auto">{quantidade}</span></>}
            {extra}
        </button>
    );

    return (
        <nav aria-label="Seções das configurações" className="flex flex-wrap gap-1 rounded-bloco bg-card p-2 ring-1 ring-border xl:block xl:px-5.5 xl:py-5">
            <p className={rotuloCls}>Categorias</p>
            {item("despesa", "Despesas", ArrowDownRight, quantidades.despesa)}
            {item("receita", "Receitas", ArrowUpRight, quantidades.receita)}
            <p className={cn(rotuloCls, "mt-2")}>Conta</p>
            {item("seguranca", "Segurança", Lock)}
            <p className={cn(rotuloCls, "mt-2")}>Recursos</p>
            {item("investimentos", "Investimentos", PiggyBank, undefined, investimentosAtivo !== undefined && (
                <> <span className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[11px] font-extrabold xl:ml-auto",
                    aberta("investimentos") ? "bg-white/20 text-primary-foreground"
                        : investimentosAtivo ? "bg-guardado text-[#2f4a9a]" : "bg-background text-muted-foreground",
                )}>{investimentosAtivo ? "Ligado" : "Desligado"}</span></>
            ))}
        </nav>
    );
}
