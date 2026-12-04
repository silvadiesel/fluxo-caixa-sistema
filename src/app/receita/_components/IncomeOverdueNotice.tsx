import { OverdueNotice } from "@/components/lancamento/lista/OverdueNotice";
import type { ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import { textoAtrasadas } from "@/lib/utils/listaLancamentos";
import { moeda } from "@/lib/utils/resumoUtils";

type IncomeOverdueNoticeProps = {
    atrasadas: ResumoLancamentos["atrasadas"];
    onVerAtrasadas(): void;
};

export function IncomeOverdueNotice({ atrasadas, onVerAtrasadas }: IncomeOverdueNoticeProps) {
    if (!atrasadas.quantidade) return null;

    return (
        <OverdueNotice rotulo="Receitas atrasadas" rotuloBotao="Ver atrasadas"
            className="bg-pendente" iconeClassName="text-pendente" onVer={onVerAtrasadas}>
            {textoAtrasadas(atrasadas, ["receita", "receitas"], ["atrasada", "atrasadas"])}<span className="font-titulo font-extrabold whitespace-nowrap tabular-nums"> · {moeda(atrasadas.valor)}</span>
        </OverdueNotice>
    );
}
