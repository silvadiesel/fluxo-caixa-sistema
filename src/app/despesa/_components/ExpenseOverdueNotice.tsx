import { OverdueNotice } from "@/components/lancamento/lista/OverdueNotice";
import type { ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import { opcoesAvisoDespesa } from "../configDespesa";

type ExpenseOverdueNoticeProps = {
    vencidas: ResumoLancamentos["atrasadas"];
    onVerVencidas(): void;
};

export function ExpenseOverdueNotice({ vencidas, onVerVencidas }: ExpenseOverdueNoticeProps) {
    if (!vencidas.quantidade) return null;

    return <OverdueNotice {...opcoesAvisoDespesa(vencidas)} onVer={onVerVencidas} />;
}
