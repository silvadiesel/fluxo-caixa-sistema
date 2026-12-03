import type { ResumoReceitas } from "@/lib/types/receitaLista.types";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { moeda, plural, rotuloQuando } from "@/lib/utils/resumoUtils";
import { complementoDoDia, type GrupoLista } from "../utils";
import { LinhaReceita } from "./LinhaReceita";

type ListaReceitasProps = {
    grupos: GrupoLista[];
    blocos: ResumoReceitas["blocos"];
    hoje: string;
    onReceber(receita: ReceitaDadosUI): void;
    onEditar(receita: ReceitaDadosUI): void;
    onExcluir(receita: ReceitaDadosUI): void;
};

const tituloBloco = { hoje: "Hoje", proximas: "Próximas", anteriores: "Anteriores" };

export function ListaReceitas({ grupos, blocos, hoje, onReceber, onEditar, onExcluir }: ListaReceitasProps) {
    return (
        <div className="space-y-3.5">
            {grupos.map(({ bloco, dias }) => {
                const totalBloco = bloco && blocos[bloco];
                const cartoes = dias.map(({ data, total, itens }) => {
                    const titulo = rotuloQuando(data, hoje);
                    const complemento = complementoDoDia(data, hoje, total.quantidade).replace(`${titulo} · `, "");

                    return (
                        <article key={data} className="rounded-bloco bg-card px-4 pt-4 pb-2.5 ring-1 ring-border sm:px-5.5">
                            <header className="flex flex-wrap items-baseline justify-between gap-x-3 pb-2">
                                <div className="flex flex-wrap items-baseline gap-x-2">
                                    <h3 className="font-titulo text-[17px] font-extrabold tracking-[-0.02em]">{titulo}</h3>
                                    <span className="text-[12.5px] font-semibold text-muted-foreground">{complemento}</span>
                                </div>
                                <span className="ml-auto font-titulo text-sm font-extrabold whitespace-nowrap text-muted-foreground tabular-nums">+ {moeda(total.valor)}</span>
                            </header>
                            <div className="divide-y-2 divide-dashed divide-divisoria">
                                {itens.map((receita) => (
                                    <LinhaReceita key={receita.id} receita={receita} hoje={hoje}
                                        onReceber={() => onReceber(receita)}
                                        onEditar={() => onEditar(receita)}
                                        onExcluir={() => onExcluir(receita)}
                                    />
                                ))}
                            </div>
                        </article>
                    );
                });

                if (!bloco || !totalBloco) return <div key="por-data" className="space-y-3.5">{cartoes}</div>;

                return (
                    <section key={bloco} aria-labelledby={`receitas-${bloco}`} className="space-y-3.5">
                        <header className="flex flex-wrap items-center gap-x-2.5 px-1.5 pt-2 text-[11.5px] font-extrabold tracking-[0.08em] text-muted-foreground uppercase">
                            <h2 id={`receitas-${bloco}`} className="text-foreground">{tituloBloco[bloco]}</h2>
                            <span>{plural(totalBloco.quantidade, "receita", "receitas")}</span>
                            <span aria-hidden className="grow border-t-2 border-dashed border-divisoria" />
                            <span className="font-titulo text-[13px] tracking-normal whitespace-nowrap normal-case tabular-nums">+ {moeda(totalBloco.valor)}</span>
                        </header>
                        {cartoes}
                    </section>
                );
            })}
        </div>
    );
}
