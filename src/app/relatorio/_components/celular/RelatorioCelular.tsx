"use client";

import { useId, useState } from "react";
import { Download, Search } from "lucide-react";
import { useBusca } from "@/lib/hooks/useBusca";
import type { PeriodoPreset } from "@/lib/types/relatorio.types";
import { cn } from "@/lib/utils";
import type { useRelatorio } from "../../useRelatorio";
import { CarregandoRelatorio } from "../CarregandoRelatorio";
import { DreTabela } from "../DreTabela";
import { ErroRelatorio } from "../ErroRelatorio";
import { EvolucaoMensal } from "../EvolucaoMensal";
import { CalendarioPeriodoFolha } from "./CalendarioPeriodoFolha";
import { GraficoCelular } from "./GraficoCelular";
import { ResumoCelular } from "./ResumoCelular";

type Tela = ReturnType<typeof useRelatorio>;
type Dados = NonNullable<Tela["dados"]>;
type Aba = "resumo" | "dre" | "evolucao";

const PERIODOS: { valor: PeriodoPreset; nome: string }[] = [
    { valor: "mes-atual", nome: "Mês atual" },
    { valor: "trimestre", nome: "Trimestre" },
    { valor: "ano", nome: "Ano" },
    { valor: "personalizado", nome: "Personalizado" },
];
const ABAS: { valor: Aba; nome: string }[] = [
    { valor: "resumo", nome: "Resumo" },
    { valor: "dre", nome: "DRE" },
    { valor: "evolucao", nome: "Evolução" },
];
const GRUPOS_FECHADOS = { custo: false, operacionais: false, financeiras: false };

const foco = "outline-none focus-visible:ring-2 focus-visible:ring-ring";
const redondo = cn("grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-card ring-1 ring-border disabled:cursor-default disabled:opacity-40", foco);
const cartao = "rounded-3xl bg-card p-4 ring-1 ring-border";

export function RelatorioCelular({ tela, onExportar }: { tela: Tela; onExportar?(): void }) {
    const { abrir: abrirBusca } = useBusca();
    // Aba e mês do gráfico são só visuais; por isso o estado fica aqui e não no hook da rota.
    const [aba, setAba] = useState<Aba>("resumo");
    const idAbas = useId();
    const pronto = tela.estado === "pronto" && !!tela.dados;

    return (
        <main className="mx-auto flex min-h-full max-w-160 flex-col">
            <header className="mb-4 flex items-center gap-2.5">
                <h1 className="mr-auto min-w-0 font-titulo text-[26px] leading-[1.1] font-extrabold tracking-[-0.03em]">
                    Relatórios
                    <small className="mt-0.75 block truncate font-sans text-[13px] font-semibold tracking-normal text-muted-foreground">
                        DRE · {tela.rotulos.subtituloCelular}
                    </small>
                </h1>
                <button type="button" aria-label="Buscar em tudo" className={redondo} onClick={abrirBusca}>
                    <Search aria-hidden className="size-4.5" />
                </button>
                <button type="button" aria-label="Exportar PDF" className={redondo} onClick={onExportar} disabled={!pronto || !onExportar}>
                    <Download aria-hidden className="size-4.5" />
                </button>
            </header>

            <div role="group" aria-label="Período" className="-mx-3.5 mb-3 flex scrollbar-hide gap-1.75 overflow-x-auto px-3.5 py-px">
                {PERIODOS.map(({ valor, nome }) => (
                    <button key={valor} type="button" aria-pressed={tela.periodo === valor} onClick={() => tela.escolherPeriodo(valor)}
                        className={cn("min-h-10 shrink-0 cursor-pointer rounded-full px-3.25 text-[13px] font-bold whitespace-nowrap tabular-nums", foco,
                            tela.periodo === valor ? "bg-primary text-primary-foreground" : "bg-card text-[#55607a] ring-1 ring-border")}>
                        {valor === "personalizado" && tela.periodo === "personalizado" ? tela.rotulos.botao : nome}
                    </button>
                ))}
            </div>

            {tela.estado === "carregando" ? (
                <CarregandoRelatorio animacao={tela.animacao} />
            ) : !pronto || !tela.dados ? (
                <ErroRelatorio onTentarDeNovo={tela.tentarDeNovo} className="rounded-3xl" />
            ) : (
                <>
                    <div role="tablist" aria-label="Partes do relatório" className="mb-3 flex rounded-full bg-divisoria p-1">
                        {ABAS.map(({ valor, nome }) => (
                            <button key={valor} type="button" role="tab" id={`${idAbas}-${valor}`} aria-selected={aba === valor}
                                aria-controls={`${idAbas}-painel`} onClick={() => setAba(valor)}
                                className={cn("min-h-10 flex-1 cursor-pointer rounded-full text-[13.5px] font-extrabold", foco,
                                    aba === valor ? "bg-primary text-primary-foreground" : "text-[#55607a]")}>
                                {nome}
                            </button>
                        ))}
                    </div>
                    <div role="tabpanel" id={`${idAbas}-painel`} aria-labelledby={`${idAbas}-${aba}`}>
                        {aba === "resumo" && (
                            <ResumoCelular dre={tela.dados.dre} indicadores={tela.dados.indicadores} comparacao={tela.comparacao} cem={tela.cem} />
                        )}
                        {aba === "dre" && (
                            <section aria-labelledby="dre-celular" className={cn(cartao, "px-3 py-3.5")}>
                                <h2 id="dre-celular" className="mb-2.5 flex items-center px-1 font-titulo text-base font-extrabold tracking-[-0.01em]">
                                    DRE
                                    <span className="ml-auto font-sans text-[11px] font-extrabold text-[#8a94a6]">VALOR · % REC. LÍQ.</span>
                                </h2>
                                <DreTabela variante="celular" itens={tela.itensDre} abertosIniciais={GRUPOS_FECHADOS} />
                            </section>
                        )}
                        {aba === "evolucao" && <Evolucao meses={tela.dados.evolucaoMensal} />}
                    </div>
                </>
            )}

            <CalendarioPeriodoFolha aberto={tela.calendarioAberto} hoje={tela.hoje}
                onOpenChange={tela.setCalendarioAberto} onGerar={tela.gerarPersonalizado} />
        </main>
    );
}

function Evolucao({ meses }: { meses: Dados["evolucaoMensal"] }) {
    // Guarda a chave do mês, e não a posição, para o gráfico voltar ao último mês quando o período muda.
    const [chave, setChave] = useState<string | null>(null);
    const chaveDe = (mes: Dados["evolucaoMensal"][number]) => `${mes.ano}-${mes.mes}`;
    const selecionado = meses.find((mes) => chaveDe(mes) === chave) ?? meses.at(-1);

    return (
        <div className="space-y-3">
            <section aria-labelledby="evolucao-celular" className={cartao}>
                <h2 id="evolucao-celular" className="mb-2.5 font-titulo text-base font-extrabold tracking-[-0.01em]">Evolução Financeira</h2>
                {selecionado ? (
                    <GraficoCelular meses={meses} selecionado={selecionado} onSelecionar={(mes) => setChave(chaveDe(mes))} />
                ) : (
                    <p className="text-[13px] font-semibold text-muted-foreground">Sem meses para mostrar.</p>
                )}
            </section>
            <EvolucaoMensal variante="celular" meses={meses} />
        </div>
    );
}
