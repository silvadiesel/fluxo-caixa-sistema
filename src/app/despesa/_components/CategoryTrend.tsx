import { cn } from "@/lib/utils";
import type { VariacaoCategoria } from "@/lib/utils/listaLancamentos";
import { tendenciaCategoriaDespesa } from "../configDespesa";

export function CategoryTrend({ variacao }: { variacao: VariacaoCategoria | null }) {
    const { classeSelo, semAnterior, igual } = tendenciaCategoriaDespesa;

    if (!variacao) return <span className={classeSelo}>{semAnterior}</span>;
    if (variacao.direcao === "igual") return <span className={classeSelo}>{igual}</span>;

    const { seta, classe } = tendenciaCategoriaDespesa[variacao.direcao];
    return <span className={cn(classeSelo, classe)}>{seta} {variacao.percentual}%</span>;
}
