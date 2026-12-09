"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { getQueryClient } from "@/lib/config/queryClient";
import dayjs from "@/lib/config/dayjs.config";
import { useAuth } from "@/lib/hooks/useAuth";
import { useBusca } from "@/lib/hooks/useBusca";
import { useLancamento } from "@/lib/hooks/useLancamento";
import { useLancamentoAcoes } from "@/lib/hooks/lancamento/useLancamentoAcoes";
import { usePrefetchTela } from "@/lib/hooks/usePrefetchTela";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { ItemResumo } from "@/lib/types/resumo.types";
import { consultaResumoInicio } from "@/lib/utils/consultas";
import { centavos, mesesAnteriores, moeda, nomeDoMes, textoPendentes, variacaoPercentual } from "@/lib/utils/resumoUtils";

export function useTelaInicial() {
    const { user, isLoading } = useAuth();
    const { abrirNovo } = useLancamento();
    const { abrir: abrirBusca } = useBusca();
    const adiantar = usePrefetchTela();
    const [hoje] = useState(() => dayjs().format("YYYY-MM-DD"));
    const [itemSelecionado, abrirBaixa] = useState<ItemResumo | null>(null);

    const acoesReceita = useLancamentoAcoes("receita");
    const acoesDespesa = useLancamentoAcoes("despesa");
    const itemBaixa = itemSelecionado && ({ ...itemSelecionado, observacoes: "" } satisfies ItemLista);

    async function baixar(data: string) {
        if (!itemBaixa) return false;
        const { id, tipo } = itemBaixa;
        const acoes = tipo === "receita" ? acoesReceita : acoesDespesa;
        return acoes.baixar(itemBaixa, data, () => abrirBaixa((atual) => atual?.id === id && atual.tipo === tipo ? null : atual));
    }

    // Sem sessão o pedido daria 401 e o toast de erro apareceria na tela de login.
    const consulta = useQuery(consultaResumoInicio(isLoading ? undefined : user?.id, hoje), getQueryClient());
    const resumo = consulta.data ?? null;
    const erro = consulta.isError;
    // Só erro de uma busca desta montagem: um erro antigo do cache não volta a avisar.
    const falhou = consulta.isError && consulta.isFetchedAfterMount;
    useEffect(() => {
        if (falhou) toast.error("Não foi possível carregar o resumo");
    }, [falhou, consulta.errorUpdatedAt]);

    const mes = hoje.slice(0, 7);
    const mesAnterior = mesesAnteriores(mes, 2)[0];

    const saldoMes = resumo ? centavos(resumo.entradas.pago - resumo.saidas.pago) : 0;
    const saldoPrevisto = resumo
        ? centavos(saldoMes + resumo.aReceber.valor - resumo.aPagar.valor)
        : 0;
    const anterior = resumo?.mesAnterior;
    const semMesAnterior = !anterior || (anterior.entradas === 0 && anterior.saidas === 0);
    const erroNaTela = erro && !resumo;
    const semDados = erroNaTela ? "Não foi possível carregar" : "";

    return {
        carregando: !resumo && !erro,
        // Se só a recarga falhar, os números anteriores continuam na tela e o aviso fica no toast.
        erro: erroNaTela,
        resumo,
        nome: user?.nome || "Usuário",
        hoje,
        mesNome: nomeDoMes(mes),
        mesAnteriorNome: nomeDoMes(mesAnterior),
        saldoMes,
        saldoPrevisto,
        variacaoEntradas: resumo ? variacaoPercentual(resumo.entradas.pago, resumo.mesAnterior.entradas) : null,
        variacaoSaidas: resumo ? variacaoPercentual(resumo.saidas.pago, resumo.mesAnterior.saidas) : null,
        diferencaSaldo: semMesAnterior
            ? null
            : centavos(saldoMes - (anterior.entradas - anterior.saidas)),
        totais: {
            aReceber: {
                valor: resumo ? moeda(resumo.aReceber.valor) : "—",
                texto: resumo ? textoPendentes("receita", resumo.aReceber) : semDados,
            },
            aPagar: {
                valor: resumo ? moeda(resumo.aPagar.valor) : "—",
                texto: resumo ? textoPendentes("despesa", resumo.aPagar) : semDados,
            },
            saldoPrevisto: {
                valor: resumo ? moeda(saldoPrevisto) : "—",
                texto: erroNaTela ? semDados : "se tudo que está pendente for pago e recebido",
            },
        },
        abrirNovo: (tipo: TipoLancamento) => abrirNovo(tipo),
        abrirBusca,
        adiantar,
        itemBaixa,
        abrirBaixa,
        fecharBaixa: () => abrirBaixa(null),
        baixar,
    };
}
