"use client";

import { Suspense } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DeleteEntryModal } from "@/components/lancamento/DeleteEntryModal";
import { ConfirmSettlementModal } from "@/components/lancamento/lista/ConfirmSettlementModal";
import { EmptyState } from "@/components/lancamento/lista/EmptyState";
import { EntryList } from "@/components/lancamento/lista/EntryList";
import { FiltersBar } from "@/components/lancamento/lista/FiltersBar";
import { ListFooter } from "@/components/lancamento/lista/ListFooter";
import { ListHeader } from "@/components/lancamento/lista/ListHeader";
import { EsqueletoLinhas } from "@/components/Esqueleto";
import { IncomeCards } from "./_components/IncomeCards";
import { IncomeOverdueNotice } from "./_components/IncomeOverdueNotice";
import { IncomeRow } from "./_components/IncomeRow";
import { filtrosDasReceitas, listaReceitas } from "./configReceita";
import { opcoesBaixa } from "@/components/lancamento/lista/opcoesBaixa";
import { MobileIncome } from "./_components/celular/MobileIncome";
import { useAlturaEstavel } from "@/lib/hooks/useAlturaEstavel";
import { useReceita } from "./useReceita";
import { useTelaLancamentosDesktop } from "@/lib/hooks/lancamento/useTelaLancamentosDesktop";

export default function IncomePage() {
    return (
        <Suspense fallback={null}>
            <ProtectedRoute>
                <IncomeContent />
            </ProtectedRoute>
        </Suspense>
    );
}

function IncomeContent() {
    const tela = useReceita();
    return tela.larga ? <DesktopIncome tela={tela} /> : <MobileIncome tela={tela} />;
}

function DesktopIncome({ tela }: { tela: ReturnType<typeof useReceita> }) {
    const desktop = useTelaLancamentosDesktop("receita", tela);
    const { resumo, umMes } = desktop;
    const cartoes = useAlturaEstavel<HTMLDivElement>(!resumo && !tela.erro, "receita:cartoes");
    const lista = useAlturaEstavel<HTMLDivElement>(!resumo && !tela.erro, "receita:lista");

    return (
        <main className="space-y-3.5">
            <ListHeader titulo={listaReceitas.titulo} tipo="receita" dicas={tela.dicas} rotuloNovo={listaReceitas.rotuloNovo} classeDicas={listaReceitas.classeDicas}
                periodo={tela.periodo} onPeriodoChange={tela.setPeriodo} onNova={tela.abrirNova} />

            <div ref={cartoes} className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-12">
                <IncomeCards umMes={umMes} periodo={resumo?.periodo} categorias={desktop.categorias}
                    comparacao={desktop.comparacao} selecionada={tela.filtroCategoria}
                    erro={tela.erro} onSelecionar={tela.setFiltroCategoria} />
            </div>

            <FiltersBar {...filtrosDasReceitas(resumo?.contagem)} busca={tela.busca} status={tela.filtroStatus} categoria={tela.filtroCategoria}
                categorias={tela.categorias} ordem={tela.ordem} pageSize={tela.pageSize}
                verAtrasadas={tela.verAtrasadas}
                onBuscaChange={tela.setBusca} onStatusChange={tela.setFiltroStatus}
                onCategoriaChange={tela.setFiltroCategoria} onOrdemChange={tela.setOrdem}
                onPageSizeChange={tela.setPageSize} onRemoverAtrasadas={() => tela.setVerAtrasadas(false)}
            />

            <div ref={lista} className="flex flex-col gap-3.5">
                {resumo && <IncomeOverdueNotice atrasadas={resumo.atrasadas} onVerAtrasadas={() => tela.setVerAtrasadas(true)} />}

                <section aria-label={listaReceitas.rotuloLista} aria-busy={!resumo && !tela.erro} className="flex flex-1 flex-col">
                    {resumo ? (
                        tela.itens.length > 0 ? (
                            <EntryList grupos={tela.grupos} blocos={resumo.blocos} hoje={tela.hoje}
                                nomes={listaReceitas.nomes}
                                renderLinha={(linha) => (
                                    <IncomeRow linha={linha}
                                        onReceber={() => desktop.selecionarParaBaixar(linha.item)}
                                        onEditar={() => tela.editar(linha.item)}
                                        onExcluir={() => desktop.selecionarParaExcluir(linha.item)} />
                                )}
                            />
                        ) : (
                            <EmptyState temFiltro={tela.temFiltro} textoVazio={listaReceitas.textoVazio}
                                textoFiltro={listaReceitas.textoFiltro} rotuloNovo={listaReceitas.rotuloNovo}
                                onLimparFiltros={tela.limparFiltros} onNova={tela.abrirNova} />
                        )
                    ) : (
                        <div className="flex flex-1 items-start justify-center rounded-bloco bg-card p-6 text-sm font-semibold text-muted-foreground ring-1 ring-border">
                            {tela.erro ? <p role="status">Não foi possível carregar</p> : <EsqueletoLinhas linhas={6} className="w-full" />}
                        </div>
                    )}
                </section>

                {resumo && <ListFooter rotulo={listaReceitas.rotuloPaginacao} nomes={listaReceitas.nomesEncontradas}
                    encontradas={resumo.encontradas} pagina={tela.page}
                    totalPaginas={tela.totalPaginas} onPaginaChange={tela.irParaPagina} />}
            </div>

            {desktop.paraBaixar && (
                <ConfirmSettlementModal item={desktop.paraBaixar} hoje={tela.hoje} {...opcoesBaixa("receita", desktop.paraBaixar)}
                    onOpenChange={desktop.mudarBaixaAberta} onConfirmar={desktop.confirmarBaixa}
                />
            )}
            {desktop.lancamentoParaExcluir && (
                <DeleteEntryModal lancamento={desktop.lancamentoParaExcluir}
                    onOpenChange={desktop.mudarExclusaoAberta} onExcluir={desktop.confirmarExclusao}
                />
            )}
        </main>
    );
}
