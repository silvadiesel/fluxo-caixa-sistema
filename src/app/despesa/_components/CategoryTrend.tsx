import { cn } from "@/lib/utils";
import { variacaoCategoria } from "@/lib/utils/listaLancamentos";
import { tendenciaCategoriaDespesa } from "../configDespesa";

type CategoryTrendProps = {
    valor: number;
    anterior: number;
};

export function CategoryTrend({ valor, anterior }: CategoryTrendProps) {
    const variacao = variacaoCategoria(valor, anterior);
    const { classeSelo, semAnterior, igual } = tendenciaCategoriaDespesa;

    if (!variacao) return <span className={classeSelo}>{semAnterior}</span>;
    if (variacao.direcao === "igual") return <span className={classeSelo}>{igual}</span>;

    const { seta, classe } = tendenciaCategoriaDespesa[variacao.direcao];
    return <span className={cn(classeSelo, classe)}>{seta} {variacao.percentual}%</span>;
}
