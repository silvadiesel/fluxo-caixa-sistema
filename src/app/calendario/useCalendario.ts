"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getQueryClient } from "@/lib/config/queryClient";
import dayjs from "@/lib/config/dayjs.config";
import { useAuth } from "@/lib/hooks/useAuth";
import { useLancamento } from "@/lib/hooks/useLancamento";
import { useLancamentoAcoes } from "@/lib/hooks/lancamento/useLancamentoAcoes";
import { useTelaLarga } from "@/lib/hooks/useTelaLarga";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { avisoErro } from "@/lib/utils/avisos";
import { consultaCalendario, urlDoCalendario } from "@/lib/utils/consultas";
import { itemParaLancamento } from "@/lib/utils/listaLancamentos";
import { centavos } from "@/lib/utils/resumoUtils";
import {
    contaParaItem,
    diaCalendario,
    diasDaLista,
    diasDaSemana,
    diasDoCalendario,
    grupoDaConta,
    intervaloDaVisao,
    moverReferencia,
    textoDoPeriodo,
    type ContaNaTela,
    type TipoDaLista,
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
    const [contaAberta, abrirConta] = useState<ContaNaTela | null>(null);
    const [lista, abrirLista] = useState<{ data: string; tipo: TipoDaLista } | null>(null);
    const [paraBaixar, pedirBaixa] = useState<ContaCalendario | null>(null);
    const [paraExcluir, pedirExclusao] = useState<ContaCalendario | null>(null);
    const [aba, setAba] = useState<"dia" | "pendentes">("dia");

    const { inicio, fim } = intervaloDaVisao(visao, referencia);
    const url = urlDoCalendario(inicio, fim, hoje);
    const client = getQueryClient();

    // `recarga` muda o painel "Todas as pendentes" e a folha "Em atraso", que ficam fora do cache.
    const recarregar = () => setRecarga((n) => n + 1);

    // Sem sessão o pedido daria 401 e o aviso de erro apareceria na tela de login.
    const consulta = useQuery(consultaCalendario(isLoading ? undefined : user?.id, url), client);
    // Totais e atrasadas de outro intervalo seguem na tela enquanto o novo carrega.
    const [ultimosDados, setUltimosDados] = useState(consulta.data);
    if (consulta.data && consulta.data !== ultimosDados) setUltimosDados(consulta.data);
    // Só erro de uma busca desta montagem: um erro antigo do cache não volta a avisar.
    const falhou = consulta.isError && consulta.isFetchedAfterMount;
    const { refetch } = consulta;
    useEffect(() => {
        if (!falhou) return;
        avisoErro("Não foi possível carregar o calendário", {
            id: "calendario-erro",
            acao: { rotulo: "Tentar de novo", onClick: () => void refetch() },
        });
    }, [falhou, consulta.errorUpdatedAt, refetch]);

    // Na recarga do mesmo intervalo os dados anteriores continuam na tela; se ela falhar, vale o erro.
    const estado: "pronto" | "erro" | "carregando" =
        consulta.isError && !consulta.isFetching ? "erro" : consulta.data ? "pronto" : "carregando";
    // Totais e atrasadas não dependem do intervalo; as contas, sim: outro intervalo só mostra as dele.
    const dados = consulta.data ?? ultimosDados ?? null;
    const contasDoIntervalo = estado === "pronto" ? dados?.contas : undefined;
    const dias = useMemo(() => diasDoCalendario(contasDoIntervalo ?? [], hoje), [contasDoIntervalo, hoje]);
    const diaDe = (data: string) => dias.get(data) ?? diaCalendario(data);
    // A lista sai dos dados de agora: as pendentes de um tipo, as pagas ou as recebidas do dia. Se o dia recarrega sem
    // contas desse grupo, ela fecha de vez, para não voltar sozinha quando os dados mudarem de novo.
    const diaDaLista = lista && diaDe(lista.data);
    const contasDaLista = lista && diaDaLista ? diaDaLista.contas.filter((c) => grupoDaConta(c) === lista.tipo) : [];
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
            void consulta.refetch();
            recarregar();
        },

        contaAberta,
        abrirConta,
        listaAberta: lista && diaDaLista && contasDaLista.length > 0
            ? { ...lista, contas: contasDaLista, total: centavos(contasDaLista.reduce((soma, c) => soma + c.valor, 0)) }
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
