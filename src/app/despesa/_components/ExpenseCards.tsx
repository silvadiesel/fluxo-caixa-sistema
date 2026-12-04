import { CategoryBars } from "@/components/lancamento/lista/CategoryBars";
import { PeriodComparisonCard } from "@/components/lancamento/lista/PeriodComparisonCard";
import { TotalCard } from "@/components/lancamento/lista/TotalCard";
import type { ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import type { ComparacaoPeriodo } from "@/lib/utils/listaLancamentos";
import type { Periodo } from "@/lib/utils/periodo";
import { opcoesCategoriasDespesa, opcoesComparacaoDespesa, opcoesTotalDespesa } from "../configDespesa";
import { CategoryTrend } from "./CategoryTrend";

type ExpenseCardsProps = {
    umMes: boolean;
    periodoSelecionado: Periodo;
    periodo?: ResumoLancamentos["periodo"];
    categorias?: ResumoLancamentos["porCategoria"];
    comparacao?: ComparacaoPeriodo;
    selecionada: string;
    onSelecionar(categoria: string): void;
    erro: boolean;
};

export function ExpenseCards({
    umMes, periodoSelecionado, periodo, categorias, comparacao, selecionada, onSelecionar, erro,
}: ExpenseCardsProps) {
    const porNome = new Map(categorias?.map((item) => [item.categoria, item]));

    return (
        <>
            <TotalCard {...opcoesTotalDespesa(umMes, periodo)} dados={periodo} erro={erro} />
            <CategoryBars {...opcoesCategoriasDespesa(periodoSelecionado, umMes, categorias?.[0]?.categoria)}
                itens={categorias} selecionada={selecionada} erro={erro} onSelecionar={onSelecionar}
                depoisDaBarra={(nome) => {
                    const item = porNome.get(nome);
                    return item && <CategoryTrend valor={item.valor} anterior={item.valorAnterior} />;
                }}
            />
            <PeriodComparisonCard {...opcoesComparacaoDespesa(umMes)} comparacao={comparacao} erro={erro} />
        </>
    );
}
