"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import dayjs from "@/lib/config/dayjs.config";
import { useAuth } from "@/lib/hooks/useAuth";
import { useBusca } from "@/lib/hooks/useBusca";
import { useLancamento } from "@/lib/hooks/useLancamento";
import { useLancamentoAcoes } from "@/lib/hooks/lancamento/useLancamentoAcoes";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { ItemResumo, ResumoTelaInicial } from "@/lib/types/resumo.types";
import { centavos, mesesAnteriores, moeda, nomeDoMes, textoPendentes, variacaoPercentual } from "@/lib/utils/resumoUtils";

export function useTelaInicial() {
    const { user, isLoading } = useAuth();
    const { abrirNovo, versao } = useLancamento();
    const { abrir: abrirBusca } = useBusca();
    const [hoje] = useState(() => dayjs().format("YYYY-MM-DD"));
    const [resumo, setResumo] = useState<ResumoTelaInicial | null>(null);
    const [erro, setErro] = useState(false);
    const [itemSelecionado, abrirBaixa] = useState<ItemResumo | null>(null);
    const [versaoResumo, setVersaoResumo] = useState(0);

    function recarregar() {
        setVersaoResumo((atual) => atual + 1);
    }

    const acoesReceita = useLancamentoAcoes("receita", recarregar);
    const acoesDespesa = useLancamentoAcoes("despesa", recarregar);
    const itemBaixa = itemSelecionado && ({ ...itemSelecionado, observacoes: "" } satisfies ItemLista);

    async function baixar(data: string) {
        if (!itemBaixa) return false;
        const { id, tipo } = itemBaixa;
        const acoes = tipo === "receita" ? acoesReceita : acoesDespesa;
        return acoes.baixar(itemBaixa, data, () => abrirBaixa((atual) => atual?.id === id && atual.tipo === tipo ? null : atual));
    }

    const usuarioId = user?.id;

    useEffect(() => {
        // Sem sessão o pedido daria 401 e o toast de erro apareceria na tela de login.
        if (!usuarioId || isLoading) return;
        let ativo = true;
        (async () => {
            try {
                const resposta = await fetch(`/api/resumo?hoje=${hoje}`);
                if (!resposta.ok) throw new Error(`GET /api/resumo ${resposta.status}`);
                const { data } = (await resposta.json()) as { data: ResumoTelaInicial };
                if (!ativo) return;
                setResumo(data);
                setErro(false);
            } catch {
                if (!ativo) return;
                setErro(true);
                toast.error("Não foi possível carregar o resumo");
            }
        })();
        return () => {
            ativo = false;
        };
    }, [hoje, versao, versaoResumo, usuarioId, isLoading]);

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
        itemBaixa,
        abrirBaixa,
        fecharBaixa: () => abrirBaixa(null),
        baixar,
    };
}
