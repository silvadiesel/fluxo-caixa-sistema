import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import dayjs from "@/lib/config/dayjs.config";
import { getQueryClient } from "@/lib/config/queryClient";
import { useAuth } from "@/lib/hooks/useAuth";
import type { PeriodoPreset, RelatorioPayload } from "@/lib/types/relatorio.types";
import { avisoErro, avisoOk } from "@/lib/utils/avisos";
import { consultaRelatorio, mesAtualDoRelatorio } from "@/lib/utils/consultas";
import { formatDateBR } from "@/lib/utils/dateUtils";
import { cemReais, comparacaoReceita, montarDre, rotuloComparacao, rotuloPeriodo } from "./relatorioUtils";

type Consulta = { tipo: PeriodoPreset; dataInicial: string; dataFinal: string };
type EstadoRelatorio = "carregando" | "erro" | "pronto";
type Animacao = "barras" | "bolinhas";

function consultaDoPreset(tipo: Exclude<PeriodoPreset, "personalizado">): Consulta {
    if (tipo === "mes-atual") return mesAtualDoRelatorio();
    const hoje = dayjs();
    const inicio = tipo === "ano"
        ? hoje.startOf("year")
        : hoje.subtract(tipo === "trimestre" ? 2 : 0, "month").startOf("month");
    const fim = tipo === "ano" ? hoje.endOf("year") : hoje.endOf("month");
    return { tipo, dataInicial: inicio.format("YYYY-MM-DD"), dataFinal: fim.format("YYYY-MM-DD") };
}

const sortearAnimacao = (): Animacao => (Math.random() < 0.5 ? "barras" : "bolinhas");

export function useRelatorio() {
    const { user, isLoading } = useAuth();
    const [hoje] = useState(() => dayjs().format("YYYY-MM-DD"));
    const [consulta, setConsulta] = useState<Consulta>(() => consultaDoPreset("mes-atual"));
    const [calendarioAberto, setCalendarioAberto] = useState(false);
    const [animacao, setAnimacao] = useState<Animacao>(sortearAnimacao);

    // Sem sessão o pedido daria 401 e o aviso de erro apareceria na tela de login.
    const { dataInicial, dataFinal } = consulta;
    const resposta = useQuery(consultaRelatorio(isLoading ? undefined : user?.id, dataInicial, dataFinal), getQueryClient());
    // Com o relatório no cache a tela mostra na hora e atualiza por baixo; o carregando é só de quando não há o que mostrar.
    const estado: EstadoRelatorio =
        resposta.isError && !resposta.isFetching ? "erro" : resposta.data ? "pronto" : "carregando";
    const dados: RelatorioPayload | null = resposta.data ? { ...resposta.data, periodo: consulta } : null;

    // A animação do primeiro carregamento vem do useState; as seguintes são sorteadas quando o período muda.
    const pedido = `${consulta.tipo}|${dataInicial}|${dataFinal}`;
    const [pedidoSorteado, setPedidoSorteado] = useState(pedido);
    if (pedidoSorteado !== pedido) {
        setPedidoSorteado(pedido);
        setAnimacao(sortearAnimacao());
    }

    // O aviso de sucesso vem depois de uma espera na tela, não quando o relatório já estava no cache.
    // Também vem quando a busca dá certo depois de um aviso de erro: com o relatório antigo na tela não há
    // espera, e sem ele o aviso de erro (que não some sozinho) ficaria aberto.
    const [esperou, setEsperou] = useState(false);
    const [avisouErro, setAvisouErro] = useState(false);
    if (estado === "carregando" && !esperou) setEsperou(true);
    const recuperou = avisouErro && resposta.isSuccess && !resposta.isFetching;
    useEffect(() => {
        if (estado !== "pronto" || !(esperou || recuperou)) return;
        setEsperou(false);
        setAvisouErro(false);
        // Mesmo id do aviso de erro: depois de um "Tentar de novo" que deu certo, o erro sai da tela.
        avisoOk("Relatório gerado com sucesso!", { id: "gerar-relatorio" });
    }, [estado, esperou, recuperou]);

    // Só erro de uma busca desta montagem: um erro antigo do cache não volta a avisar.
    const falhou = resposta.isError && resposta.isFetchedAfterMount;
    const { refetch } = resposta;
    useEffect(() => {
        if (!falhou) return;
        setAvisouErro(true);
        avisoErro("Não deu para gerar o relatório", {
            id: "gerar-relatorio",
            acao: { rotulo: "Tentar de novo", onClick: () => void refetch() },
        });
    }, [falhou, resposta.errorUpdatedAt, refetch]);

    function escolherPeriodo(tipo: PeriodoPreset) {
        if (tipo === "personalizado") {
            setCalendarioAberto(true);
            return;
        }
        if (tipo !== consulta.tipo) setConsulta(consultaDoPreset(tipo));
    }

    function gerarPersonalizado(dataInicial: string, dataFinal: string) {
        setConsulta({ tipo: "personalizado", dataInicial, dataFinal });
        setCalendarioAberto(false);
    }

    async function exportarPdf() {
        if (!dados) return;
        try {
            // O @react-pdf/renderer só carrega quando alguém pede o PDF.
            const { baixarRelatorioPdf } = await import("./_components/RelatorioPdf");
            await baixarRelatorioPdf(dados);
        } catch {
            avisoErro("Não deu para gerar o PDF");
        }
    }

    const comparacao = dados && {
        variacao: comparacaoReceita(dados.dre.receitaLiquida, dados.comparacao.receitaLiquidaAnterior),
        rotulo: rotuloComparacao(dados.periodo.tipo, dados.comparacao.dataInicial),
        titleDatas: `${formatDateBR(dados.comparacao.dataInicial)} a ${formatDateBR(dados.comparacao.dataFinal)}`,
    };

    return {
        estado,
        dados,
        itensDre: dados ? montarDre(dados.dre) : [],
        cem: dados ? cemReais(dados.dre) : null,
        comparacao,
        hoje,
        periodo: consulta.tipo,
        rotulos: rotuloPeriodo(consulta.tipo, consulta.dataInicial, consulta.dataFinal),
        escolherPeriodo,
        calendarioAberto,
        setCalendarioAberto,
        gerarPersonalizado,
        tentarDeNovo: () => void refetch(),
        exportarPdf,
        animacao,
    };
}
