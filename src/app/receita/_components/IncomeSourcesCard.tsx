import type { ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import { cn } from "@/lib/utils";
import { moeda } from "@/lib/utils/resumoUtils";
import { LoadingDots } from "./LoadingDots";

type IncomeSourcesCardProps = {
    categorias?: ResumoLancamentos["porCategoria"];
    selecionada: string;
    erro: boolean;
    onSelecionar(categoria: string): void;
};

export function IncomeSourcesCard({ categorias, selecionada, erro, onSelecionar }: IncomeSourcesCardProps) {
    const maior = categorias?.[0];
    return (
        <section aria-labelledby="titulo-categorias-receitas" className="min-w-0 rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border xl:col-span-4">
            <h2 id="titulo-categorias-receitas" className="mb-2 font-titulo text-[17px] font-extrabold tracking-[-0.02em]">
                Receitas por categoria
            </h2>
            {maior ? (
                <>
                    <div className="max-h-27 overflow-y-auto px-0.5">
                        {categorias?.map(({ categoria, valor }) => (
                            <button key={categoria} type="button" title={categoria} aria-pressed={selecionada === categoria}
                                onClick={() => onSelecionar(categoria)}
                                className={cn("grid w-full cursor-pointer grid-cols-[minmax(0,7rem)_minmax(1rem,1fr)_auto] items-center gap-2.5 rounded-lg px-2 py-1.25 text-left text-[12.5px] font-bold hover:bg-background focus-visible:outline-2 focus-visible:-outline-offset-2", selecionada === categoria && "bg-background")}
                            >
                                <span className="truncate">{categoria}</span>{" "}
                                <span aria-hidden className="h-2.25 overflow-hidden rounded-full bg-background">
                                    <span className="block h-full rounded-full bg-lima-forte" style={{ width: `${maior.valor > 0 ? valor / maior.valor * 100 : 0}%` }} />
                                </span>
                                <span className="text-right font-titulo font-extrabold whitespace-nowrap tabular-nums">{moeda(valor)}</span>
                            </button>
                        ))}
                    </div>
                    <p className="mt-2 px-2 text-[12.5px] font-semibold text-muted-foreground">
                        Categoria com maior receita: <span title={maior.categoria} className="inline-block max-w-full truncate align-bottom">{maior.categoria}</span>.
                        {" "}Clicar numa categoria filtra a lista.
                    </p>
                </>
            ) : <p className="text-sm text-muted-foreground">{erro ? "Não foi possível carregar" : categorias ? "—" : <LoadingDots />}</p>}
        </section>
    );
}
