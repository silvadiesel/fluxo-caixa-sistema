import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Secao } from "../useConfiguracao";

type MenuConfiguracaoProps = {
    secao: Secao;
    quantidades: { despesa?: number; receita?: number };
    onAbrir(secao: Secao): void;
};

// Em linha (abaixo de 1280px) os rótulos de grupo somem; os itens continuam com o nome da seção.
const rotuloCls = "hidden px-3.5 pt-2 pb-1 text-[11.5px] font-extrabold tracking-[0.07em] uppercase opacity-70 xl:block";

export function MenuConfiguracao({ secao, quantidades, onAbrir }: MenuConfiguracaoProps) {
    const item = (valor: Secao, nome: string, Icone: LucideIcon, quantidade?: number) => (
        <button type="button" aria-current={secao === valor ? "page" : undefined} onClick={() => onAbrir(valor)}
            className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-[14px] px-3.5 py-2.75 text-left text-sm font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring xl:w-full",
                secao === valor ? "bg-primary text-primary-foreground" : "text-[#55607a] hover:bg-background",
            )}>
            <Icone aria-hidden className="size-4.5 shrink-0" />
            {nome}
            {quantidade !== undefined && <> <span className="text-xs tabular-nums opacity-70 xl:ml-auto">{quantidade}</span></>}
        </button>
    );

    return (
        <nav aria-label="Seções das configurações" className="flex flex-wrap gap-1 rounded-bloco bg-card p-2 ring-1 ring-border xl:block xl:px-5.5 xl:py-5">
            <p className={rotuloCls}>Categorias</p>
            {item("despesa", "Despesas", ArrowDownRight, quantidades.despesa)}
            {item("receita", "Receitas", ArrowUpRight, quantidades.receita)}
            <p className={cn(rotuloCls, "mt-2")}>Conta</p>
            {item("seguranca", "Segurança", Lock)}
        </nav>
    );
}
