import type { DREDetalhado, Indicadores } from "@/lib/types/relatorio.types";
import { cn } from "@/lib/utils";
import { moeda, moedaInteira } from "@/lib/utils/resumoUtils";
import { formatarPercentual, textosCemReais, type cemReais } from "../../relatorioUtils";
import type { useRelatorio } from "../../useRelatorio";
import { IndicadoresCard } from "../IndicadoresCard";

type ResumoCelularProps = {
    dre: DREDetalhado;
    indicadores: Indicadores;
    comparacao: ReturnType<typeof useRelatorio>["comparacao"];
    cem: ReturnType<typeof cemReais>;
};

const cartao = "rounded-3xl bg-card ring-1 ring-border";

export function ResumoCelular({ dre, indicadores, comparacao, cem }: ResumoCelularProps) {
    // Sem receita líquida a API devolve margem 0, que ali não quer dizer nada: a tela mostra "—".
    const margem = (valor: number) => `margem ${formatarPercentual(dre.receitaLiquida > 0 ? valor : null)}`;
    const totais = [
        { titulo: "Receita líquida", valor: dre.receitaLiquida, rodape: textoDaComparacao(comparacao), title: comparacao?.rotulo === "contra o período anterior" ? comparacao.titleDatas : undefined },
        { titulo: "Lucro bruto", valor: dre.lucroBruto, rodape: margem(indicadores.margemBruta) },
        { titulo: "Result. operacional", valor: dre.resultadoOperacional, rodape: margem(indicadores.margemOperacional) },
        { titulo: "Lucro", valor: dre.lucro, rodape: margem(indicadores.margemLiquida), lima: true },
    ];

    return (
        <div className="space-y-3">
            <section aria-label="Totais do período" className="grid grid-cols-2 gap-2.5">
                {totais.map(({ titulo, valor, rodape, title, lima }) => (
                    <div key={titulo} className={cn("min-w-0 rounded-3xl px-3.5 py-3.25", lima ? "bg-lima" : "bg-card ring-1 ring-border")}>
                        <h2 className="truncate text-[11px] font-extrabold tracking-[0.07em] text-[#55607a] uppercase">{titulo}</h2>
                        <p className="mt-1 mb-0.5 font-titulo text-xl font-extrabold tracking-[-0.02em] whitespace-nowrap tabular-nums">{moedaInteira(valor)}</p>
                        <span title={title} className="text-xs font-semibold text-[#55607a]">{rodape}</span>
                    </div>
                ))}
            </section>
            <CemReaisCelular cem={cem} />
            <IndicadoresCard variante="celular" indicadores={indicadores} receitaLiquida={dre.receitaLiquida} />
        </div>
    );
}

function textoDaComparacao(comparacao: ResumoCelularProps["comparacao"]): string {
    if (!comparacao?.variacao) return "Sem base para comparar";
    const { direcao, percentual } = comparacao.variacao;
    const seta = direcao === "sobe" ? "▲ " : direcao === "cai" ? "▼ " : "";
    return `${seta}${percentual}% ${comparacao.rotulo}`;
}

function CemReaisCelular({ cem }: { cem: ResumoCelularProps["cem"] }) {
    const textos = cem && textosCemReais(cem);
    return (
        <section aria-labelledby="cem-reais-celular" className={cn(cartao, "p-4")}>
            <h2 id="cem-reais-celular" className="mb-2.5 font-titulo text-base font-extrabold tracking-[-0.01em]">De cada R$ 100 que entraram</h2>
            {!textos ? (
                <p className="text-[13px] font-semibold text-muted-foreground">Sem receita recebida neste período.</p>
            ) : (
                <>
                    <div aria-hidden className="mb-2.5 flex h-6.5 overflow-hidden rounded-full">
                        {textos.fatias.map((fatia) => (
                            <i key={fatia.nome} className={fatia.classe} style={{ flexGrow: fatia.valor, flexBasis: 0 }} />
                        ))}
                    </div>
                    <ul>
                        {textos.fatias.map((fatia) => (
                            <li key={fatia.nome} className="flex items-center gap-2 py-1.5 text-[13.5px] font-semibold">
                                <i aria-hidden className={cn("size-2.75 shrink-0 rounded-[4px]", fatia.classe)} />
                                <span className="min-w-0 truncate">{fatia.nome}</span>
                                <b className="ml-auto font-titulo text-[13.5px] font-extrabold whitespace-nowrap tabular-nums">{moeda(fatia.valor)}</b>
                            </li>
                        ))}
                    </ul>
                    {textos.prejuizo && <p className="mt-1 text-[13px] font-extrabold text-[#9a3412]">{textos.prejuizo}</p>}
                </>
            )}
        </section>
    );
}
