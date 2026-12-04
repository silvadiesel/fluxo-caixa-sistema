import { OverdueNotice } from "@/components/lancamento/lista/OverdueNotice";
import type { ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import { opcoesAvisoDespesa } from "../configDespesa";

type ExpenseOverdueNoticeProps = {
    vencidas: ResumoLancamentos["atrasadas"];
    proximos7: ResumoLancamentos["proximos7"];
    onVerVencidas(): void;
};

export function ExpenseOverdueNotice({ vencidas, proximos7, onVerVencidas }: ExpenseOverdueNoticeProps) {
    if (!vencidas.quantidade) return null;

    return <OverdueNotice {...opcoesAvisoDespesa(vencidas, proximos7)} onVer={onVerVencidas} />;
}
