import { CategoryBars } from "@/components/lancamento/lista/CategoryBars";
import { PeriodComparisonCard } from "@/components/lancamento/lista/PeriodComparisonCard";
import { TotalCard } from "@/components/lancamento/lista/TotalCard";
import type { ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import type { ComparacaoPeriodo } from "@/lib/utils/listaLancamentos";
import { moeda, plural } from "@/lib/utils/resumoUtils";

type IncomeCardsProps = {
    umMes: boolean;
    periodo?: ResumoLancamentos["periodo"];
    categorias?: ResumoLancamentos["porCategoria"];
    comparacao?: ComparacaoPeriodo;
    selecionada: string;
    onSelecionar(categoria: string): void;
    erro: boolean;
};

function classeSelo(diferenca: number) {
    if (diferenca > 0) return "bg-lima text-lime-800";
    if (diferenca < 0) return "bg-coral text-orange-800";
    return "bg-background text-muted-foreground";
}

export function IncomeCards({ umMes, periodo, categorias, comparacao, selecionada, onSelecionar, erro }: IncomeCardsProps) {
    const maiorCategoria = categorias?.[0]?.categoria;

    return (
        <>
            <TotalCard className="bg-lima" titulo={umMes ? "Receitas do mês" : "Receitas do período"}
                dados={periodo} rotulos={["Já recebido", "Ainda a receber"]} classesBarra={["bg-primary/85", "bg-white/75"]}
                erro={erro}>
                {periodo && (
                    <div className="mt-3 flex flex-wrap gap-x-4.5 gap-y-1 border-t-2 border-dashed border-primary/14 pt-2.5 text-[12.5px] font-bold">
                        <span>{plural(periodo.quantidade, "receita", "receitas")}</span>
                        <span>Média por receita <b className="font-titulo text-sm whitespace-nowrap tabular-nums">{moeda(periodo.media)}</b></span>
                    </div>
                )}
            </TotalCard>
            <CategoryBars titulo="Receitas por categoria" itens={categorias} classeBarra="bg-lima-forte"
                selecionada={selecionada} erro={erro} onSelecionar={onSelecionar}
                nota={<>
                    Categoria com maior receita: <span title={maiorCategoria} className="inline-block max-w-full truncate align-bottom">{maiorCategoria}</span>.
                    {" "}Clicar numa categoria filtra a lista.
                </>} />
            <PeriodComparisonCard titulo={umMes ? "Comparação com o mês anterior" : "Comparação com o período anterior"}
                comparacao={comparacao} classeSelo={classeSelo} classesBarra={{ atual: "bg-lima-forte", outras: "bg-lima/55" }}
                rotuloBarras="Recebido nos últimos seis meses" erro={erro} />
        </>
    );
}
