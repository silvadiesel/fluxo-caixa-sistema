import { useState } from "react";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import { compararPeriodos, itemParaLancamento } from "@/lib/utils/listaLancamentos";
import { ehUmMes } from "@/lib/utils/periodo";
import type { useTelaLancamentos } from "./useTelaLancamentos";

type Tela = Pick<ReturnType<typeof useTelaLancamentos>, "periodo" | "resumo" | "erro" | "baixar" | "excluir">;

export function useTelaLancamentosDesktop(tipo: TipoLancamento, tela: Tela) {
    const [paraBaixar, setParaBaixar] = useState<ItemLista | null>(null);
    const [paraExcluir, setParaExcluir] = useState<ItemLista | null>(null);
    const resumo = tela.erro ? null : tela.resumo;

    return {
        resumo,
        umMes: ehUmMes(tela.periodo),
        comparacao: resumo ? compararPeriodos(resumo, tela.periodo.ate) : undefined,
        paraBaixar,
        selecionarParaBaixar: setParaBaixar,
        // O item fica selecionado até o modal fechar, inclusive durante o envio.
        mudarBaixaAberta: (aberto: boolean) => { if (!aberto) setParaBaixar(null); },
        confirmarBaixa: (data: string) => paraBaixar ? tela.baixar(paraBaixar, data) : Promise.resolve(false),
        lancamentoParaExcluir: paraExcluir && itemParaLancamento(paraExcluir, tipo),
        selecionarParaExcluir: setParaExcluir,
        mudarExclusaoAberta: (aberto: boolean) => { if (!aberto) setParaExcluir(null); },
        confirmarExclusao: () => paraExcluir ? tela.excluir(paraExcluir) : Promise.resolve(false),
    };
}
