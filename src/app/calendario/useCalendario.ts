"use client";

import { useEffect, useMemo, useState } from "react";
import dayjs from "@/lib/config/dayjs.config";
import { useAuth } from "@/lib/hooks/useAuth";
import { useLancamento } from "@/lib/hooks/useLancamento";
import { useLancamentoAcoes } from "@/lib/hooks/lancamento/useLancamentoAcoes";
import { useTelaLarga } from "@/lib/hooks/useTelaLarga";
import type { CalendarioResposta, ContaCalendario } from "@/lib/types/calendario.types";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { avisoErro } from "@/lib/utils/avisos";
import { itemParaLancamento } from "@/lib/utils/listaLancamentos";
import {
    contaParaItem,
    diaCalendario,
    diasDaLista,
    diasDaSemana,
    diasDoCalendario,
    intervaloDaVisao,
    moverReferencia,
    textoDoPeriodo,
    type ContaNaTela,
    type Visao,
} from "./calendarioUtils";

export function useCalendario() {
    const { user, isLoading } = useAuth();
    const { abrirNovo, abrirEdicao, versao } = useLancamento();
    // Recalculado a cada render, como em Lançamentos: com a página aberta na virada do dia, a baixa não sugere ontem.
    const hoje = dayjs().format("YYYY-MM-DD");
    const [visaoEscolhida, setVisao] = useState<Visao>("mes");
    // Abaixo de 1024px a Agenda só tem o mês; a escolha volta quando a tela alarga.
    const visao: Visao = useTelaLarga() ? visaoEscolhida : "mes";
    const [referencia, setReferencia] = useState(hoje);
    const [recarga, setRecarga] = useState(0);
    const [carregado, setCarregado] = useState<{ url: string; dados: CalendarioResposta } | null>(null);
    const [urlComErro, setUrlComErro] = useState<string | null>(null);
    const [contaAberta, abrirConta] = useState<ContaNaTela | null>(null);
    const [lista, abrirLista] = useState<{ data: string; tipo: TipoLancamento } | null>(null);
    const [paraBaixar, pedirBaixa] = useState<ContaCalendario | null>(null);
    const [paraExcluir, pedirExclusao] = useState<ContaCalendario | null>(null);
    const [aba, setAba] = useState<"dia" | "pendentes">("dia");

    const { inicio, fim } = intervaloDaVisao(visao, referencia);
    const url = `/api/calendario?inicio=${inicio}&fim=${fim}&hoje=${hoje}`;
    const usuarioId = user?.id;

    const recarregar = () => setRecarga((n) => n + 1);

    useEffect(() => {
        // Sem sessão o pedido daria 401 e o aviso de erro apareceria na tela de login.
        if (!usuarioId || isLoading) return;
        // Uma resposta que chega depois de o intervalo mudar é descartada.
        let ativo = true;
        (async () => {
            try {
                const resposta = await fetch(url, { cache: "no-store" });
                if (!resposta.ok) throw new Error(`GET /api/calendario ${resposta.status}`);
                const { data } = (await resposta.json()) as { data: CalendarioResposta };
                if (!ativo) return;
                setCarregado({ url, dados: data });
                setUrlComErro(null);
            } catch {
                if (!ativo) return;
                setUrlComErro(url);
                avisoErro("Não foi possível carregar o calendário", {
                    id: "calendario-erro",
                    acao: { rotulo: "Tentar de novo", onClick: () => setRecarga((n) => n + 1) },
                });
            }
        })();
        return () => {
            ativo = false;
        };
    }, [url, versao, recarga, usuarioId, isLoading]);

    // Na recarga do mesmo intervalo os dados anteriores continuam na tela; se ela falhar, vale o erro.
    const estado: "pronto" | "erro" | "carregando" =
        urlComErro === url ? "erro" : carregado?.url === url ? "pronto" : "carregando";
    // Totais e atrasadas não dependem do intervalo; as contas, sim: outro intervalo só mostra as dele.
    const dados = carregado?.dados ?? null;
    const contasDoIntervalo = estado === "pronto" ? dados?.contas : undefined;
    const dias = useMemo(() => diasDoCalendario(contasDoIntervalo ?? [], hoje), [contasDoIntervalo, hoje]);
    const diaDe = (data: string) => dias.get(data) ?? diaCalendario(data);
    // A lista sai dos dados de agora. Se o dia recarrega sem contas daquele tipo, ela fecha de vez, para não voltar
    // sozinha quando os dados mudarem de novo.
    const diaDaLista = lista && diaDe(lista.data);
    const contasDaLista = lista && diaDaLista ? diaDaLista.contas.filter((c) => c.tipo === lista.tipo) : [];
    if (lista && estado === "pronto" && contasDaLista.length === 0) abrirLista(null);

    const acoesReceita = useLancamentoAcoes("receita", recarregar);
    const acoesDespesa = useLancamentoAcoes("despesa", recarregar);

    async function baixar(data: string): Promise<boolean> {
        if (!paraBaixar) return false;
        const conta = paraBaixar;
        const acoes = conta.tipo === "receita" ? acoesReceita : acoesDespesa;
        return acoes.baixar(contaParaItem(conta), data, () =>
            pedirBaixa((atual) => (atual?.id === conta.id && atual.tipo === conta.tipo ? null : atual)),
        );
    }

    async function excluir(): Promise<boolean> {
        if (!paraExcluir) return false;
        const conta = paraExcluir;
        const acoes = conta.tipo === "receita" ? acoesReceita : acoesDespesa;
        const fechar = () =>
            pedirExclusao((atual) => (atual?.id === conta.id && atual.tipo === conta.tipo ? null : atual));
        const excluiu = await acoes.excluir(contaParaItem(conta), fechar);
        if (excluiu) fechar();
        return excluiu;
    }

    return {
        hoje,
        visao,
        setVisao,
        referencia,
        selecionarDia(data: string) {
            setReferencia(data);
            setAba("dia");
        },
        mover: (passo: -1 | 1) => setReferencia((r) => moverReferencia(visao, r, passo)),
        irParaHoje: () => setReferencia(hoje),
        textoPeriodo: textoDoPeriodo(visao, referencia),
        aba,
        setAba,
        // Muda sempre que o calendário recarrega, para o painel "Todas as pendentes" recarregar junto.
        versaoDados: versao + recarga,

        estado,
        dados,
        diaDe,
        diaSelecionado: diaDe(referencia),
        semana: diasDaSemana(referencia, diaDe),
        lista: diasDaLista(referencia, dias),
        tentarDeNovo() {
            setUrlComErro(null);
            recarregar();
        },

        contaAberta,
        abrirConta,
        listaAberta: lista && diaDaLista && contasDaLista.length > 0
            ? { ...lista, contas: contasDaLista, total: lista.tipo === "receita" ? diaDaLista.totais.aReceber : diaDaLista.totais.aPagar }
            : null,
        abrirLista,
        paraBaixar,
        pedirBaixa,
        baixar,
        paraExcluir,
        pedirExclusao,
        excluir,
        editar(conta: ContaCalendario) {
            abrirConta(null);
            abrirEdicao(itemParaLancamento(contaParaItem(conta), conta.tipo));
        },
        novo: (tipo: TipoLancamento) => abrirNovo(tipo, referencia),
    };
}
