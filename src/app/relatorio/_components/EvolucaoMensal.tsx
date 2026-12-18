import { useId } from "react";
import type { EvolucaoMensalItem } from "@/lib/types/relatorio.types";
import { cn } from "@/lib/utils";
import { moeda } from "@/lib/utils/resumoUtils";
import { margemDoMes, rotulosDoMes } from "../relatorioUtils";

type EvolucaoMensalProps = {
    meses: EvolucaoMensalItem[];
    variante?: "computador" | "celular";
    className?: string;
};

const linha = "grid grid-cols-[4.5rem_repeat(3,minmax(0,1fr))_3.5rem] items-center gap-2";

/** Os últimos 3 meses de `meses`, com receitas, despesas, lucro e margem. */
export function EvolucaoMensal({ meses, variante = "computador", className }: EvolucaoMensalProps) {
    const tituloId = useId();
    const ultimos = meses.slice(-3);
    const valores = ({ receitas, despesas, lucro }: EvolucaoMensalItem) => [
        { nome: "Receitas", valor: moeda(receitas) },
        { nome: "Despesas", valor: moeda(despesas) },
        { nome: "Lucro", valor: moeda(lucro) },
        { nome: "Margem", valor: margemDoMes(lucro, receitas) },
    ];

    if (variante === "celular") {
        return (
            <section aria-labelledby={tituloId} className={cn("rounded-3xl bg-card p-4 ring-1 ring-border", className)}>
                <h2 id={tituloId} className="mb-2.5 font-titulo text-base font-extrabold tracking-[-0.01em]">Evolução Mensal</h2>
                <ul>
                    {/* Do mês mais novo para o mais antigo, como no mockup. */}
                    {[...ultimos].reverse().map((mes) => (
                        <li key={`${mes.ano}-${mes.mes}`} className="border-t border-[#e3e8ee] py-3 first:border-t-0 first:pt-0.5">
                            <b className="font-titulo text-[14.5px] font-extrabold">{rotulosDoMes(mes.mes, mes.ano).curto}</b>
                            <dl className="mt-1.25 grid grid-cols-2 gap-x-3.5 gap-y-1 text-[12.5px] font-semibold text-muted-foreground">
                                {valores(mes).map(({ nome, valor }) => (
                                    <div key={nome} className="flex min-w-0 justify-between gap-2">
                                        <dt>{nome}</dt>
                                        <dd className="font-bold whitespace-nowrap text-foreground tabular-nums">{valor}</dd>
                                    </div>
                                ))}
                            </dl>
                        </li>
                    ))}
                </ul>
            </section>
        );
    }

    return (
        <section aria-labelledby={tituloId} className={cn("rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border", className)}>
            <h2 id={tituloId} className="mb-0.5 font-titulo text-[17px] font-extrabold tracking-[-0.02em]">Evolução Mensal</h2>
            <p className="mb-1.5 text-[12.5px] font-semibold text-muted-foreground">Comparativo dos últimos 3 meses</p>
            <div role="table" aria-labelledby={tituloId}>
                <div role="row" className={cn(linha, "pt-0.5 pb-1.5 text-[11px] font-extrabold tracking-[0.07em] text-muted-foreground uppercase")}>
                    <span role="columnheader"><span className="sr-only">Mês</span></span>
                    {["Receitas", "Despesas", "Lucro", "Margem"].map((titulo) => (
                        <span key={titulo} role="columnheader" className="text-right">{titulo}</span>
                    ))}
                </div>
                {ultimos.map((mes) => (
                    <div key={`${mes.ano}-${mes.mes}`} role="row" className={cn(linha, "border-t-2 border-dashed border-divisoria py-2.5 text-[13px] font-bold")}>
                        <span role="rowheader">{rotulosDoMes(mes.mes, mes.ano).longo}</span>
                        {valores(mes).map(({ nome, valor }) => (
                            <span key={nome} role="cell" className="text-right font-titulo whitespace-nowrap tabular-nums">{valor}</span>
                        ))}
                    </div>
                ))}
            </div>
        </section>
    );
}
