"use client";

import { CircleHelp } from "lucide-react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useTelaLarga } from "@/lib/hooks/useTelaLarga";
import { CalendarioPeriodoModal } from "./_components/CalendarioPeriodoModal";
import { CarregandoRelatorio } from "./_components/CarregandoRelatorio";
import { RelatorioCelular } from "./_components/celular/RelatorioCelular";
import { CemReais } from "./_components/CemReais";
import { DreTabela } from "./_components/DreTabela";
import { ErroRelatorio } from "./_components/ErroRelatorio";
import { EvolucaoFinanceira } from "./_components/EvolucaoFinanceira";
import { EvolucaoMensal } from "./_components/EvolucaoMensal";
import { IndicadoresCard } from "./_components/IndicadoresCard";
import { RelatorioHeader } from "./_components/RelatorioHeader";
import { TotaisRelatorio } from "./_components/TotaisRelatorio";
import { gruposAbertosNoComputador } from "./relatorioUtils";
import { useRelatorio } from "./useRelatorio";

type Tela = ReturnType<typeof useRelatorio>;

export default function RelatorioPage() {
    return (
        <ProtectedRoute>
            <RelatorioConteudo />
        </ProtectedRoute>
    );
}

function RelatorioConteudo() {
    const tela = useRelatorio();
    const telaLarga = useTelaLarga();
    if (!telaLarga) return <RelatorioCelular tela={tela} onExportar={tela.exportarPdf} />;
    return (
        // A main ocupa a área que rola inteira para o carregando ficar no meio do espaço abaixo do topo.
        <main className="flex min-h-full flex-col gap-3.5">
            <RelatorioHeader periodo={tela.periodo} rotuloPersonalizado={tela.rotulos.botao}
                podeExportar={tela.estado === "pronto" && !!tela.dados} onPeriodo={tela.escolherPeriodo}
                onExportar={tela.exportarPdf} />
            {tela.estado === "carregando" ? (
                <CarregandoRelatorio animacao={tela.animacao} />
            ) : tela.estado === "erro" || !tela.dados ? (
                <ErroRelatorio onTentarDeNovo={tela.tentarDeNovo} />
            ) : (
                <ConteudoComputador tela={tela} dados={tela.dados} />
            )}
            <CalendarioPeriodoModal aberto={tela.calendarioAberto} hoje={tela.hoje}
                onOpenChange={tela.setCalendarioAberto} onGerar={tela.gerarPersonalizado} />
        </main>
    );
}

function ConteudoComputador({ tela, dados }: { tela: Tela; dados: NonNullable<Tela["dados"]> }) {
    return (
        <>
            <TotaisRelatorio dre={dados.dre} indicadores={dados.indicadores} comparacao={tela.comparacao} />
            {/* Metade para cada lado até 1536px: com 5 de 12, os valores da Evolução Mensal não cabem a 1280–1440px. */}
            <div className="grid gap-3.5 xl:grid-cols-12">
                <section aria-labelledby="dre-titulo" className="min-w-0 rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border xl:col-span-6 2xl:col-span-7">
                    <h2 id="dre-titulo" className="mb-0.5 font-titulo text-[17px] font-extrabold tracking-[-0.02em]">Demonstrativo de Resultado (DRE)</h2>
                    <p className="mb-1.5 text-[12.5px] font-semibold text-muted-foreground">
                        Estrutura completa do resultado financeiro. Clique num grupo para abrir ou fechar.
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger aria-label="O que é a coluna % rec. líq."
                                    className="ml-1 inline-grid size-5 cursor-help place-items-center rounded-full align-middle text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                                    <CircleHelp aria-hidden className="size-4" />
                                </TooltipTrigger>
                                <TooltipContent side="top" className="max-w-64 text-[12.5px] font-semibold">
                                    A coluna “% rec. líq.” mostra quanto cada linha representa da receita líquida.
                                </TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </p>
                    <DreTabela itens={tela.itensDre} abertosIniciais={gruposAbertosNoComputador(tela.itensDre)} />
                </section>
                {/* A coluna fica do tamanho do conteúdo e acompanha a rolagem de um DRE longo. Só gruda quando cabe
                    inteira na altura da tela; senão a Evolução Mensal ficaria escondida embaixo. */}
                <div className="flex min-w-0 flex-col gap-3.5 xl:col-span-6 xl:self-start 2xl:col-span-5 xl:[@media(min-height:920px)]:sticky xl:[@media(min-height:920px)]:top-3.5">
                    <IndicadoresCard indicadores={dados.indicadores} receitaLiquida={dados.dre.receitaLiquida} />
                    <EvolucaoFinanceira meses={dados.evolucaoMensal} />
                    <EvolucaoMensal meses={dados.evolucaoMensal} />
                </div>
            </div>
            <CemReais cem={tela.cem} periodo={tela.rotulos.deCemReais} />
        </>
    );
}
