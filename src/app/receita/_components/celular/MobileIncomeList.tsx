import dayjs from "@/lib/config/dayjs.config";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import { plural } from "@/lib/utils/resumoUtils";
import type { GrupoLista, LinhaLancamento } from "@/lib/utils/listaLancamentos";
import { MobileIncomeRow } from "./MobileIncomeRow";

type MobileIncomeListProps = {
    grupos: GrupoLista[];
    hoje: string;
    onAbrirConta(linha: LinhaLancamento): void;
    onReceber(receita: ItemLista): void;
};

function tituloDia(data: string, hoje: string) {
    const dia = dayjs(data);
    const semana = dia.format("ddd").replace(/\.$/, "");
    const rotulo = data === hoje ? "Hoje" : semana.charAt(0).toUpperCase() + semana.slice(1);
    return `${rotulo}, ${dia.format("DD/MM")}`;
}

export function MobileIncomeList({ grupos, hoje, onAbrirConta, onReceber }: MobileIncomeListProps) {
    return grupos.flatMap(({ dias }) => dias.map(({ data, itens, total }) => (
        <div key={data} className="space-y-1.5">
            <div className="flex flex-wrap items-baseline gap-x-2 px-1">
                <h2 className="font-titulo text-[15px] font-extrabold">{tituloDia(data, hoje)}</h2>
                <span className="text-xs font-semibold text-muted-foreground">
                    {plural(total.quantidade, "lançamento", "lançamentos")}
                </span>
            </div>
            <ul className="rounded-3xl border bg-card px-3 py-0.5">
                {itens.map((linha) => (
                    <MobileIncomeRow key={linha.item.id} {...{ linha, onAbrirConta, onReceber }} />
                ))}
            </ul>
        </div>
    )));
}
