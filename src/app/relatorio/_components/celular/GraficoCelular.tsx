import type { EvolucaoMensalItem } from "@/lib/types/relatorio.types";
import { cn } from "@/lib/utils";
import { moeda } from "@/lib/utils/resumoUtils";
import { rotulosDoMes } from "../../relatorioUtils";

type GraficoCelularProps = {
    meses: EvolucaoMensalItem[];
    selecionado: EvolucaoMensalItem;
    onSelecionar(mes: EvolucaoMensalItem): void;
};

/** Barras em HTML: no toque não há hover, então os valores do mês escolhido ficam no quadro de baixo. */
export function GraficoCelular({ meses, selecionado, onSelecionar }: GraficoCelularProps) {
    const maior = Math.max(0, ...meses.flatMap(({ receitas, despesas }) => [receitas, despesas]));
    const altura = (valor: number) => `${maior > 0 ? (Math.max(0, valor) / maior) * 100 : 0}%`;

    return (
        <>
            <div className="mt-1.5 flex h-32.5 items-end gap-2">
                {meses.map((mes) => {
                    const ativo = mes === selecionado;
                    return (
                        <button key={`${mes.ano}-${mes.mes}`} type="button" aria-pressed={ativo} onClick={() => onSelecionar(mes)}
                            className={cn("flex h-full min-w-0 flex-1 cursor-pointer flex-col items-center justify-end gap-1.25 rounded-xl pt-1.5 pb-1 text-[11px] font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                ativo ? "bg-background text-foreground" : "text-muted-foreground")}>
                            <span aria-hidden className="flex h-full w-full items-end justify-center gap-0.75">
                                <i className="w-2.75 rounded-t-[5px] rounded-b-xs bg-lima-forte" style={{ height: altura(mes.receitas) }} />
                                <i className="w-2.75 rounded-t-[5px] rounded-b-xs bg-coral-forte" style={{ height: altura(mes.despesas) }} />
                            </span>
                            {mes.mes}
                        </button>
                    );
                })}
            </div>
            <section aria-label="Valores do mês" aria-live="polite"
                className="mt-3 grid gap-1.25 rounded-2xl bg-background px-3.5 py-3 text-[13px] font-semibold">
                <b className="font-titulo text-sm font-extrabold">{rotulosDoMes(selecionado.mes, selecionado.ano).curto}</b>
                <Valor cor="bg-lima-forte" nome="Receitas" valor={selecionado.receitas} />
                <Valor cor="bg-coral-forte" nome="Despesas" valor={selecionado.despesas} />
                <span className="mt-0.5 flex items-center gap-1.75 border-t border-[#d5dbe3] pt-1.75 font-extrabold">
                    Lucro
                    <b className="ml-auto font-titulo text-[13.5px] font-extrabold whitespace-nowrap tabular-nums">{moeda(selecionado.lucro)}</b>
                </span>
            </section>
        </>
    );
}

function Valor({ cor, nome, valor }: { cor: string; nome: string; valor: number }) {
    return (
        <span className="flex items-center gap-1.75">
            <i aria-hidden className={cn("size-2.25 rounded-[3px]", cor)} />
            {nome}
            <b className="ml-auto font-titulo text-[13.5px] font-extrabold whitespace-nowrap tabular-nums">{moeda(valor)}</b>
        </span>
    );
}
