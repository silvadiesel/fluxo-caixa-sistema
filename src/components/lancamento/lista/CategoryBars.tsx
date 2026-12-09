import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { CategoriaCartao } from "@/lib/utils/listaLancamentos";
import { moeda } from "@/lib/utils/resumoUtils";
import { EsqueletoForma } from "@/components/Esqueleto";

type CategoryBarsProps = {
    titulo: string;
    itens?: CategoriaCartao[];
    classeBarra: string;
    depoisDaBarra?(item: CategoriaCartao): ReactNode;
    selecionada: string;
    erro: boolean;
    onSelecionar(categoria: string): void;
};

export function CategoryBars({ titulo, itens, classeBarra, selecionada, onSelecionar, depoisDaBarra, erro }: CategoryBarsProps) {
    const tituloId = useId();
    return (
        <section aria-labelledby={tituloId} className="min-w-0 rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border xl:col-span-4">
            <h2 id={tituloId} className="mb-2 font-titulo text-[17px] font-extrabold tracking-[-0.02em]">
                {titulo}
            </h2>
            {itens?.length ? (
                <div className="px-0.5">
                    {itens.map((item) => {
                        const { categoria, valor, largura } = item;
                        return (
                            <button key={categoria} type="button" title={categoria} aria-pressed={selecionada === categoria}
                                onClick={() => onSelecionar(categoria)}
                                className={cn("grid w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.25 text-left text-[12.5px] font-bold hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2",
                                    depoisDaBarra ? "grid-cols-[minmax(0,7rem)_minmax(1rem,1fr)_auto_auto]" : "grid-cols-[minmax(0,7rem)_minmax(1rem,1fr)_auto]",
                                    selecionada === categoria && "bg-background")}
                            >
                                <span className="truncate">{categoria}</span>{" "}
                                <span aria-hidden className="h-2.25 overflow-hidden rounded-full bg-background">
                                    <span className={cn("block h-full rounded-full", classeBarra)} style={{ width: `${largura}%` }} />
                                </span>
                                <span className="text-right font-titulo font-extrabold whitespace-nowrap tabular-nums">{moeda(valor)}</span>
                                {depoisDaBarra?.(item)}
                            </button>
                        );
                    })}
                </div>
            ) : !erro && !itens ? (
                <div role="status" className="px-0.5">
                    <span className="sr-only">Carregando</span>
                    {[70, 50, 35, 20, 10].map((largura, i) => (
                        <div key={i} aria-hidden className="grid grid-cols-[minmax(0,7rem)_minmax(1rem,1fr)_auto] items-center gap-2.5 px-2 py-1.75">
                            <EsqueletoForma className="h-3 w-4/5" />
                            <EsqueletoForma className="h-2.25 rounded-full" style={{ width: `${largura}%` }} />
                            <EsqueletoForma className="h-3 w-16" />
                        </div>
                    ))}
                </div>
            ) : <p className="text-sm text-muted-foreground">{erro ? "Não foi possível carregar" : "—"}</p>}
        </section>
    );
}
