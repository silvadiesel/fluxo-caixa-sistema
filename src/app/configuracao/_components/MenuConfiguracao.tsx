import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Secao } from "../useConfiguracao";

type MenuConfiguracaoProps = {
    secao: Secao;
    quantidades: { despesa?: number; receita?: number };
    onAbrir(secao: Secao): void;
};

const rotuloCls = "px-3.5 pt-2 pb-1 text-[11.5px] font-extrabold tracking-[0.07em] uppercase opacity-70";

export function MenuConfiguracao({ secao, quantidades, onAbrir }: MenuConfiguracaoProps) {
    const item = (valor: Secao, nome: string, Icone: LucideIcon, quantidade?: number) => (
        <button type="button" aria-current={secao === valor ? "page" : undefined} onClick={() => onAbrir(valor)}
            className={cn(
                "flex w-full cursor-pointer items-center gap-2.5 rounded-[14px] px-3.5 py-2.75 text-left text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring",
                secao === valor ? "bg-primary text-primary-foreground" : "text-[#55607a] hover:bg-background",
            )}>
            <Icone aria-hidden className="size-4.5 shrink-0" />
            {nome}
            {quantidade !== undefined && <> <span className="ml-auto text-xs tabular-nums opacity-70">{quantidade}</span></>}
        </button>
    );

    return (
        <nav aria-label="Seções das configurações" className="rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border">
            <p className={rotuloCls}>Categorias</p>
            {item("despesa", "Despesas", ArrowDownRight, quantidades.despesa)}
            {item("receita", "Receitas", ArrowUpRight, quantidades.receita)}
            <p className={cn(rotuloCls, "mt-2")}>Conta</p>
            {item("seguranca", "Segurança", Lock)}
        </nav>
    );
}
