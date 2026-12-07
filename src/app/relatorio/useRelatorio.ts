import { useEffect, useRef, useState } from "react";
import dayjs from "@/lib/config/dayjs.config";
import { useAuth } from "@/lib/hooks/useAuth";
import { useLancamento } from "@/lib/hooks/useLancamento";
import type { PeriodoPreset, RelatorioPayload } from "@/lib/types/relatorio.types";
import { avisoErro, avisoOk } from "@/lib/utils/avisos";
import { formatDateBR } from "@/lib/utils/dateUtils";
import { cemReais, comparacaoReceita, montarDre, rotuloComparacao, rotuloPeriodo } from "./relatorioUtils";

type Consulta = { tipo: PeriodoPreset; dataInicial: string; dataFinal: string };
type EstadoRelatorio = "carregando" | "erro" | "pronto";
type Animacao = "barras" | "bolinhas";

function consultaDoPreset(tipo: Exclude<PeriodoPreset, "personalizado">): Consulta {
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
    const { versao } = useLancamento();
    const [hoje] = useState(() => dayjs().format("YYYY-MM-DD"));
    const [consulta, setConsulta] = useState<Consulta>(() => consultaDoPreset("mes-atual"));
    const [revisao, setRevisao] = useState(0);
    const [estado, setEstado] = useState<EstadoRelatorio>("carregando");
    const [dados, setDados] = useState<RelatorioPayload | null>(null);
    const [calendarioAberto, setCalendarioAberto] = useState(false);
    const [animacao, setAnimacao] = useState<Animacao>(sortearAnimacao);
    const usuarioId = user?.id;

    // A animação do primeiro carregamento vem do useState; as seguintes são sorteadas quando o pedido muda.
    // Guardar o pedido sorteado evita trocar a animação na segunda execução do efeito do StrictMode.
    const pedido = `${consulta.tipo}|${consulta.dataInicial}|${consulta.dataFinal}|${revisao}|${versao}`;
    const pedidoSorteado = useRef(pedido);

    useEffect(() => {
        // Sem sessão o pedido daria 401 e o aviso de erro apareceria na tela de login.
        if (!usuarioId || isLoading) return;
        const controller = new AbortController();
        setEstado("carregando");
        if (pedidoSorteado.current !== pedido) {
            pedidoSorteado.current = pedido;
            setAnimacao(sortearAnimacao());
        }

        (async () => {
            try {
                const { dataInicial, dataFinal } = consulta;
                const resposta = await fetch(`/api/relatorio?${new URLSearchParams({ dataInicial, dataFinal })}`, {
                    cache: "no-store",
                    signal: controller.signal,
                });
                if (!resposta.ok) throw new Error(`GET /api/relatorio ${resposta.status}`);
                const resultado = (await resposta.json()) as Omit<RelatorioPayload, "periodo">;
                if (controller.signal.aborted) return;
                setDados({ ...resultado, periodo: consulta });
                setEstado("pronto");
                // Mesmo id do aviso de erro: depois de um "Tentar de novo" que deu certo, o erro sai da tela.
                avisoOk("Relatório gerado com sucesso!", { id: "gerar-relatorio" });
            } catch {
                if (controller.signal.aborted) return;
                setEstado("erro");
                avisoErro("Não deu para gerar o relatório", {
                    id: "gerar-relatorio",
                    acao: { rotulo: "Tentar de novo", onClick: () => setRevisao((atual) => atual + 1) },
                });
            }
        })();
        return () => controller.abort();
    }, [usuarioId, isLoading, consulta, pedido]);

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
        tentarDeNovo: () => setRevisao((atual) => atual + 1),
        exportarPdf,
        animacao,
    };
}
