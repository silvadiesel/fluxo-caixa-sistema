import { useState } from "react";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { ehUmMes } from "@/lib/utils/periodo";
import type { useReceita } from "./useReceita";
import { compararPeriodos, receitaParaLancamento } from "./utils";

type Tela = Pick<ReturnType<typeof useReceita>, "periodo" | "resumo" | "erro" | "receber" | "excluir">;

export function useReceitaDesktop(tela: Tela) {
    const [paraReceber, setParaReceber] = useState<ReceitaDadosUI | null>(null);
    const [paraExcluir, setParaExcluir] = useState<ReceitaDadosUI | null>(null);
    const resumo = tela.erro ? null : tela.resumo;

    return {
        resumo,
        umMes: ehUmMes(tela.periodo),
        comparacao: resumo ? compararPeriodos(resumo, tela.periodo.ate) : undefined,
        paraReceber,
        selecionarParaReceber: setParaReceber,
        // A receita fica selecionada até o modal fechar, inclusive durante o envio.
        mudarRecebimentoAberto: (aberto: boolean) => { if (!aberto) setParaReceber(null); },
        confirmarRecebimento: (data: string) => paraReceber ? tela.receber(paraReceber, data) : Promise.resolve(false),
        lancamentoParaExcluir: paraExcluir && receitaParaLancamento(paraExcluir),
        selecionarParaExcluir: setParaExcluir,
        mudarExclusaoAberta: (aberto: boolean) => { if (!aberto) setParaExcluir(null); },
        confirmarExclusao: () => paraExcluir ? tela.excluir(paraExcluir) : Promise.resolve(false),
    };
}
