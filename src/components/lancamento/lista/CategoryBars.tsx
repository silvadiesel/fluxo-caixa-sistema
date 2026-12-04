import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { moeda } from "@/lib/utils/resumoUtils";
import { LoadingDots } from "./LoadingDots";

type CategoryBarsProps = {
    titulo: string;
    itens?: { categoria: string; valor: number }[];
    classeBarra: string;
    depoisDaBarra?(categoria: string): ReactNode;
    nota: ReactNode;
    selecionada: string;
    erro: boolean;
    onSelecionar(categoria: string): void;
};

export function CategoryBars({ titulo, itens, classeBarra, selecionada, onSelecionar, depoisDaBarra, nota, erro }: CategoryBarsProps) {
    const tituloId = useId();
    const maior = itens?.[0];
    return (
        <section aria-labelledby={tituloId} className="min-w-0 rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border xl:col-span-4">
            <h2 id={tituloId} className="mb-2 font-titulo text-[17px] font-extrabold tracking-[-0.02em]">
                {titulo}
            </h2>
            {maior ? (
                <>
                    <div className="max-h-27 overflow-y-auto px-0.5">
                        {itens.map(({ categoria, valor }) => (
                            <button key={categoria} type="button" title={categoria} aria-pressed={selecionada === categoria}
                                onClick={() => onSelecionar(categoria)}
                                className={cn("grid w-full cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.25 text-left text-[12.5px] font-bold hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2",
                                    depoisDaBarra ? "grid-cols-[minmax(0,7rem)_minmax(1rem,1fr)_auto_auto]" : "grid-cols-[minmax(0,7rem)_minmax(1rem,1fr)_auto]",
                                    selecionada === categoria && "bg-background")}
                            >
                                <span className="truncate">{categoria}</span>{" "}
                                <span aria-hidden className="h-2.25 overflow-hidden rounded-full bg-background">
                                    <span className={cn("block h-full rounded-full", classeBarra)} style={{ width: `${maior.valor > 0 ? valor / maior.valor * 100 : 0}%` }} />
                                </span>
                                <span className="text-right font-titulo font-extrabold whitespace-nowrap tabular-nums">{moeda(valor)}</span>
                                {depoisDaBarra?.(categoria)}
                            </button>
                        ))}
                    </div>
                    <p className="mt-2 px-2 text-[12.5px] font-semibold text-muted-foreground">
                        {nota}
                    </p>
                </>
            ) : <p className="text-sm text-muted-foreground">{erro ? "Não foi possível carregar" : itens ? "—" : <LoadingDots />}</p>}
        </section>
    );
}
