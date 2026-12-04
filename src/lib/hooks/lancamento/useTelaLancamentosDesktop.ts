import { useState } from "react";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import { categoriasDoCartao, compararPeriodos, itemParaLancamento } from "@/lib/utils/listaLancamentos";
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
        categorias: resumo ? categoriasDoCartao(resumo.porCategoria) : undefined,
        paraBaixar,
        selecionarParaBaixar: setParaBaixar,
        // O item fica selecionado até o modal fechar, inclusive durante o envio.
        mudarBaixaAberta: (aberto: boolean) => { if (!aberto) setParaBaixar(null); },
        confirmarBaixa(data: string) {
            const item = paraBaixar;
            if (!item) return Promise.resolve(false);
            return tela.baixar(item, data, () => setParaBaixar((atual) => atual?.id === item.id ? null : atual));
        },
        lancamentoParaExcluir: paraExcluir && itemParaLancamento(paraExcluir, tipo),
        selecionarParaExcluir: setParaExcluir,
        mudarExclusaoAberta: (aberto: boolean) => { if (!aberto) setParaExcluir(null); },
        confirmarExclusao() {
            const item = paraExcluir;
            if (!item) return Promise.resolve(false);
            return tela.excluir(item, () => setParaExcluir((atual) => atual?.id === item.id ? null : atual));
        },
    };
}
