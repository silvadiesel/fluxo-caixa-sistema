import { useState } from "react";
import { useInvestimentos } from "@/lib/hooks/useInvestimentos";
import { formatDateBR } from "@/lib/utils/dateUtils";
import { evolucao, totalAtual, valorAtual, variacao, variacaoDesdeMesAnterior } from "@/lib/utils/investimentos";
import { formatarValor, lerValor } from "@/lib/utils/lancamento";
import { mesesAnteriores, nomeDoMes } from "@/lib/utils/resumoUtils";
import { useFormInvestimento } from "./useFormInvestimento";

/** "Atualizar valor" aberto num investimento: valor e data como digitados. */
export type Atualizacao = { id: number; valor: string; data: string; erro?: string; enviando: boolean };

/** A faixa "Guardado" da Tela inicial e o painel que ela abre. Nada daqui entra nos totais do caixa. */
export function useGuardado(hoje: string) {
    const inv = useInvestimentos();
    const [aberto, setAberto] = useState(false);
    const [escolhidoId, setEscolhidoId] = useState<number | null>(null);
    const [atualizacao, setAtualizacao] = useState<Atualizacao | null>(null);

    const { investimentos } = inv;
    const form = useFormInvestimento({ investimentos, acoes: inv, hoje });
    const [mesAnterior] = mesesAnteriores(hoje.slice(0, 7), 2);
    // Com um investimento só, o histórico dele já vem aberto.
    const expandidoId = investimentos.length === 1 ? investimentos[0].id : escolhidoId;
    const nomeMesAnterior = nomeDoMes(`${mesAnterior}-01`);
    const variacaoMes = variacaoDesdeMesAnterior(investimentos, hoje);
    // Um investimento só: compara com o valor anotado antes, que diz mais que o fim do mês passado.
    const doUnico = investimentos.length === 1 ? variacao(investimentos[0]) : null;
    const destaque = doUnico
        ? { valor: doUnico.valor, desde: formatDateBR(doUnico.desde).slice(0, 5) }
        : investimentos.length > 1 && variacaoMes !== null ? { valor: variacaoMes, desde: nomeMesAnterior } : null;

    function abrirAtualizacao(id: number) {
        const investimento = investimentos.find((i) => i.id === id);
        const atual = investimento && valorAtual(investimento);
        setAtualizacao({ id, valor: atual ? formatarValor(atual.valor) : "", data: hoje, enviando: false });
    }

    async function salvarAtualizacao() {
        if (!atualizacao || atualizacao.enviando) return;
        const valor = lerValor(atualizacao.valor);
        if (!Number.isFinite(valor) || valor < 0) return setAtualizacao({ ...atualizacao, erro: "Informe o valor." });
        if (!atualizacao.data) return setAtualizacao({ ...atualizacao, erro: "Informe a data." });
        setAtualizacao({ ...atualizacao, erro: undefined, enviando: true });
        const ok = await inv.anotarValor(atualizacao.id, { valor, data: atualizacao.data });
        setAtualizacao((a) => (ok ? null : a && { ...a, enviando: false }));
    }

    return {
        visivel: inv.ativo && !inv.carregando,
        carregando: inv.carregando,
        investimentos,
        resumo: {
            total: totalAtual(investimentos),
            variacaoMes,
            mesAnterior: nomeMesAnterior,
            destaque,
            evolucao: evolucao(investimentos, hoje, 6),
        },
        painel: {
            /** Último dia aceito no "Atualizar valor". */
            hoje,
            aberto,
            abrir: () => setAberto(true),
            mudarAberto: (v: boolean) => {
                setAberto(v);
                if (!v) setAtualizacao(null);
            },
            expandidoId,
            alternar: (id: number) => {
                setEscolhidoId((atual) => (atual === id ? null : id));
                setAtualizacao(null);
            },
            atualizacao,
            abrirAtualizacao,
            mudarAtualizacao: (m: Partial<Pick<Atualizacao, "valor" | "data">>) =>
                setAtualizacao((a) => a && { ...a, ...m, erro: undefined }),
            cancelarAtualizacao: () => setAtualizacao(null),
            salvarAtualizacao,
        },
        form,
        hoje,
    };
}
