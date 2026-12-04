import { Fragment, useId, type ReactNode } from "react";
import type { ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import { moeda, plural, rotuloQuando } from "@/lib/utils/resumoUtils";
import { complementoDoDia, type GrupoLista, type LinhaLancamento } from "@/lib/utils/listaLancamentos";

type EntryListProps = {
    grupos: GrupoLista[];
    blocos: ResumoLancamentos["blocos"];
    hoje: string;
    nomes: [string, string];
    sinal: "+" | "−";
    renderLinha(linha: LinhaLancamento): ReactNode;
};

const tituloBloco = { hoje: "Hoje", proximas: "Próximas", anteriores: "Anteriores" };

export function EntryList({ grupos, blocos, hoje, nomes, sinal, renderLinha }: EntryListProps) {
    const listaId = useId();

    return (
        <div className="space-y-3.5">
            {grupos.map(({ bloco, dias }) => {
                const totalBloco = bloco && blocos[bloco];
                const cartoes = dias.map(({ data, total, itens }) => {
                    const titulo = rotuloQuando(data, hoje);
                    const complemento = complementoDoDia(data, hoje, total.quantidade, nomes).replace(`${titulo} · `, "");

                    return (
                        <article key={data} className="rounded-bloco bg-card px-4 pt-4 pb-2.5 ring-1 ring-border sm:px-5.5">
                            <header className="flex flex-wrap items-baseline justify-between gap-x-3 pb-2">
                                <div className="flex flex-wrap items-baseline gap-x-2">
                                    <h3 className="font-titulo text-[17px] font-extrabold tracking-[-0.02em]">{titulo}</h3>
                                    <span className="text-[12.5px] font-semibold text-muted-foreground">{complemento}</span>
                                </div>
                                <span className="ml-auto font-titulo text-sm font-extrabold whitespace-nowrap text-muted-foreground tabular-nums">{sinal} {moeda(total.valor)}</span>
                            </header>
                            <div className="divide-y-2 divide-dashed divide-divisoria">
                                {itens.map((linha) => (
                                    <Fragment key={linha.item.id}>{renderLinha(linha)}</Fragment>
                                ))}
                            </div>
                        </article>
                    );
                });

                if (!bloco || !totalBloco) return <div key="por-data" className="space-y-3.5">{cartoes}</div>;

                return (
                    <section key={bloco} aria-labelledby={`${listaId}-${bloco}`} className="space-y-3.5">
                        <header className="flex flex-wrap items-center gap-x-2.5 px-1.5 pt-2 text-[11.5px] font-extrabold tracking-[0.08em] text-muted-foreground uppercase">
                            <h2 id={`${listaId}-${bloco}`} className="text-foreground">{tituloBloco[bloco]}</h2>
                            <span>{plural(totalBloco.quantidade, ...nomes)}</span>
                            <span aria-hidden className="grow border-t-2 border-dashed border-divisoria" />
                            <span className="font-titulo text-[13px] tracking-normal whitespace-nowrap normal-case tabular-nums">{sinal} {moeda(totalBloco.valor)}</span>
                        </header>
                        {cartoes}
                    </section>
                );
            })}
        </div>
    );
}
