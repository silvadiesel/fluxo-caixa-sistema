import Link from "next/link";
import { ChevronDown, Lightbulb, Search, SlidersHorizontal } from "lucide-react";
import type { DicasTela } from "@/lib/hooks/lancamento/useDicas";
import { cn } from "@/lib/utils";
import { tituloPeriodoCurto, type Periodo } from "@/lib/utils/periodo";
import { DicasPopover } from "../DicasPopover";

type MobileHeaderProps = {
    ativo: "despesa" | "receita";
    hrefs: { despesa: string; receita: string };
    periodo: Periodo;
    filtrosAtivos: number;
    onBuscar(): void;
    onAbrirFiltros(): void;
    onAbrirPeriodo(): void;
    dicas: DicasTela;
    /** No tablet as dicas abrem na caixa, como no computador; no celular, na folha (`onAbrirDicas`). */
    dicasEmCaixa: boolean;
    onAbrirDicas(): void;
    /** Props que adiantam os dados da outra aba no toque ou no foco. */
    adiantar?(href: string): object;
};

const foco = "outline-none focus-visible:ring-2 focus-visible:ring-ring";
const redondo = cn("relative grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border bg-card", foco);
const aba = cn("flex min-h-11 flex-1 items-center justify-center rounded-full text-sm font-extrabold", foco);
const pilula = cn("inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-full border bg-card px-3.5 text-sm font-extrabold", foco);
const abas = [{ lado: "despesa", rotulo: "Despesas" }, { lado: "receita", rotulo: "Receitas" }] as const;

export function MobileHeader({
    ativo, hrefs, periodo, filtrosAtivos, onBuscar, onAbrirFiltros, onAbrirPeriodo, dicas, dicasEmCaixa, onAbrirDicas, adiantar,
}: MobileHeaderProps) {
    const quantidadeDicas = dicas.lista?.length ?? 0;
    return (
        <header className="space-y-3">
            <div className="flex items-center gap-2.5">
                <h1 className="mr-auto font-titulo text-[26px] leading-tight font-extrabold tracking-[-0.03em]">
                    Lançamentos
                </h1>
                <button type="button" aria-label="Buscar em tudo" className={redondo} onClick={onBuscar}>
                    <Search aria-hidden className="size-4.5" />
                </button>
                <button type="button" aria-label={filtrosAtivos ? `Filtrar e ordenar, ${filtrosAtivos} em uso` : "Filtrar e ordenar"}
                    aria-haspopup="dialog" className={redondo} onClick={onAbrirFiltros}>
                    <SlidersHorizontal aria-hidden className="size-4.5" />
                    {filtrosAtivos > 0 && (
                        <span aria-hidden className="absolute -top-1 -right-1 grid size-4.5 place-items-center rounded-full bg-primary text-[11px] font-extrabold text-primary-foreground">
                            {filtrosAtivos}
                        </span>
                    )}
                </button>
            </div>
            <nav aria-label="Tipos de lançamento" className="flex rounded-full bg-divisoria p-1">
                {abas.map(({ lado, rotulo }) => (
                    <Link key={lado} href={hrefs[lado]} {...adiantar?.(hrefs[lado])} aria-current={ativo === lado ? "page" : undefined}
                        className={cn(aba, ativo === lado ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
                        {rotulo}
                    </Link>
                ))}
            </nav>
            <div className="flex items-center justify-between gap-2">
                <button type="button" aria-haspopup="dialog" className={pilula} onClick={onAbrirPeriodo}>
                    {tituloPeriodoCurto(periodo)}
                    <ChevronDown aria-hidden className="size-3.5 shrink-0" />
                </button>
                {dicasEmCaixa ? (
                    <DicasPopover tipo={ativo} dicas={dicas}>
                        <button type="button" className={pilula}>
                            <Lightbulb aria-hidden className="size-4 shrink-0" />
                            {quantidadeDicas ? `Dicas · ${quantidadeDicas}` : "Dicas"}
                        </button>
                    </DicasPopover>
                ) : (
                    <button type="button" aria-haspopup="dialog" className={pilula} onClick={onAbrirDicas}>
                        <Lightbulb aria-hidden className="size-4 shrink-0" />
                        {quantidadeDicas ? `Dicas · ${quantidadeDicas}` : "Dicas"}
                    </button>
                )}
            </div>
        </header>
    );
}
