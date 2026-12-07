import { cn } from "@/lib/utils";
import { moeda } from "@/lib/utils/resumoUtils";
import { textosCemReais, type cemReais } from "../relatorioUtils";

type CemReaisProps = {
    cem: ReturnType<typeof cemReais>;
    /** "de dezembro" ou "do período", para o subtítulo. */
    periodo: string;
    className?: string;
};

export function CemReais({ cem, periodo, className }: CemReaisProps) {
    const textos = cem && textosCemReais(cem);
    return (
        <section aria-labelledby="cem-reais-titulo" className={cn("rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border", className)}>
            <h2 id="cem-reais-titulo" className="mb-0.5 font-titulo text-[17px] font-extrabold tracking-[-0.02em]">De cada R$ 100 que entraram</h2>
            {!textos ? (
                <p className="text-[12.5px] font-semibold text-muted-foreground">Sem receita recebida neste período.</p>
            ) : (
                <>
                    <p className="text-[12.5px] font-semibold text-muted-foreground">
                        Para onde foi a receita bruta {periodo}, do imposto até o lucro.
                    </p>
                    <div aria-hidden className="mt-3 flex h-11.5 gap-1">
                        {textos.fatias.map((fatia) => (
                            <div key={fatia.nome} style={{ flexGrow: fatia.valor, flexBasis: 0 }}
                                className={cn("grid min-w-0 place-items-center overflow-hidden rounded-xl font-titulo text-[15px] font-extrabold tabular-nums", fatia.classe)}>
                                {fatia.rotuloBarra}
                            </div>
                        ))}
                    </div>
                    {/* A barra e a legenda visível escondem o valor das fatias pequenas; o leitor de tela recebe a lista inteira. */}
                    <ul className="sr-only">
                        {textos.fatias.map((fatia) => <li key={fatia.nome}>{fatia.nome}: {moeda(fatia.valor)}</li>)}
                    </ul>
                    <ul aria-hidden className="mt-1.75 flex gap-1 text-[11.5px] font-bold text-[#55607a]">
                        {textos.fatias.map((fatia) => (
                            <li key={fatia.nome} title={fatia.legenda || undefined} style={{ flexGrow: fatia.valor, flexBasis: 0 }}
                                className="min-w-0 truncate px-0.5">
                                {fatia.legenda}
                            </li>
                        ))}
                    </ul>
                    {textos.prejuizo && (
                        <p className="mt-1.5 text-right text-[12.5px] font-extrabold text-[#9a3412]">{textos.prejuizo}</p>
                    )}
                </>
            )}
        </section>
    );
}
