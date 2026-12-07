"use client";

import { useEffect, useMemo, useState } from "react";
import dayjs from "@/lib/config/dayjs.config";
import { useAuth } from "@/lib/hooks/useAuth";
import { useLancamento } from "@/lib/hooks/useLancamento";
import { useLancamentoAcoes } from "@/lib/hooks/lancamento/useLancamentoAcoes";
import type { CalendarioResposta, ContaCalendario } from "@/lib/types/calendario.types";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { avisoErro } from "@/lib/utils/avisos";
import { itemParaLancamento } from "@/lib/utils/listaLancamentos";
import {
    contaParaItem,
    intervaloDaVisao,
    moverReferencia,
    porDia,
    textoDoPeriodo,
    type Visao,
} from "./calendarioUtils";

export function useCalendario() {
    const { user, isLoading } = useAuth();
    const { abrirNovo, abrirEdicao, versao } = useLancamento();
    const [hoje] = useState(() => dayjs().format("YYYY-MM-DD"));
    const [visao, setVisao] = useState<Visao>("mes");
    const [referencia, setReferencia] = useState(hoje);
    const [recarga, setRecarga] = useState(0);
    const [carregado, setCarregado] = useState<{ url: string; dados: CalendarioResposta } | null>(null);
    const [urlComErro, setUrlComErro] = useState<string | null>(null);
    const [contaAberta, abrirConta] = useState<ContaCalendario | null>(null);
    const [paraBaixar, pedirBaixa] = useState<ContaCalendario | null>(null);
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

    const dados = carregado?.dados ?? null;
    const contasPorDia = useMemo(() => porDia(dados?.contas ?? []), [dados]);

    // Na recarga do mesmo intervalo os dados anteriores continuam na tela.
    const estado = carregado?.url === url ? "pronto" : urlComErro === url ? "erro" : "carregando";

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
        contasPorDia,
        contasDoDia: contasPorDia.get(referencia) ?? [],
        tentarDeNovo() {
            setUrlComErro(null);
            recarregar();
        },

        contaAberta,
        abrirConta,
        paraBaixar,
        pedirBaixa,
        baixar,
        editar(conta: ContaCalendario) {
            abrirConta(null);
            abrirEdicao(itemParaLancamento(contaParaItem(conta), conta.tipo));
        },
        novo: (tipo: TipoLancamento) => abrirNovo(tipo, referencia),
    };
}
