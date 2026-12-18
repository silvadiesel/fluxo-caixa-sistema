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
import { ExpenseCards } from "./_components/ExpenseCards";
import { ExpenseOverdueNotice } from "./_components/ExpenseOverdueNotice";
import { ExpenseRow } from "./_components/ExpenseRow";
import { MobileExpense } from "./_components/celular/MobileExpense";
import { filtrosDasDespesas, listaDespesas } from "./configDespesa";
import { opcoesBaixa } from "@/components/lancamento/lista/opcoesBaixa";
import { useAlturaEstavel } from "@/lib/hooks/useAlturaEstavel";
import { useDespesa } from "./useDespesa";
import { useTelaLancamentosDesktop } from "@/lib/hooks/lancamento/useTelaLancamentosDesktop";

export default function ExpensePage() {
    return (
        <Suspense fallback={null}>
            <ProtectedRoute>
                <ExpenseContent />
            </ProtectedRoute>
        </Suspense>
    );
}

function ExpenseContent() {
    const tela = useDespesa();
    return tela.larga ? <DesktopExpense tela={tela} /> : <MobileExpense tela={tela} />;
}

function DesktopExpense({ tela }: { tela: ReturnType<typeof useDespesa> }) {
    const desktop = useTelaLancamentosDesktop("despesa", tela);
    const { resumo, umMes } = desktop;
    const cartoes = useAlturaEstavel<HTMLDivElement>(!resumo && !tela.erro, "despesa:cartoes");
    const lista = useAlturaEstavel<HTMLDivElement>(!resumo && !tela.erro, "despesa:lista");

    return (
        <main className="space-y-3.5">
            <ListHeader titulo={listaDespesas.titulo} tipo="despesa" dicas={tela.dicas} rotuloNovo={listaDespesas.rotuloNovo} classeDicas={listaDespesas.classeDicas}
                periodo={tela.periodo} onPeriodoChange={tela.setPeriodo} onNova={tela.abrirNova} />

            <div ref={cartoes} className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-12">
                <ExpenseCards umMes={umMes} periodo={resumo?.periodo} categorias={desktop.categorias}
                    comparacao={desktop.comparacao} selecionada={tela.filtroCategoria}
                    erro={tela.erro} onSelecionar={tela.setFiltroCategoria} />
            </div>

            <FiltersBar {...filtrosDasDespesas(resumo?.contagem)} busca={tela.busca} status={tela.filtroStatus} categoria={tela.filtroCategoria}
                categorias={tela.categorias} ordem={tela.ordem} pageSize={tela.pageSize}
                verAtrasadas={tela.verAtrasadas}
                onBuscaChange={tela.setBusca} onStatusChange={tela.setFiltroStatus}
                onCategoriaChange={tela.setFiltroCategoria} onOrdemChange={tela.setOrdem}
                onPageSizeChange={tela.setPageSize} onRemoverAtrasadas={() => tela.setVerAtrasadas(false)}
            />

            <div ref={lista} className="flex flex-col gap-3.5">
                {resumo && <ExpenseOverdueNotice vencidas={resumo.atrasadas} onVerVencidas={() => tela.setVerAtrasadas(true)} />}

                <section aria-label={listaDespesas.rotuloLista} aria-busy={!resumo && !tela.erro} className="flex flex-1 flex-col">
                    {resumo ? (
                        tela.itens.length > 0 ? (
                            <EntryList grupos={tela.grupos} blocos={resumo.blocos} hoje={tela.hoje}
                                nomes={listaDespesas.nomes}
                                renderLinha={(linha) => (
                                    <ExpenseRow linha={linha}
                                        onPagar={() => desktop.selecionarParaBaixar(linha.item)}
                                        onEditar={() => tela.editar(linha.item)}
                                        onExcluir={() => desktop.selecionarParaExcluir(linha.item)} />
                                )}
                            />
                        ) : (
                            <EmptyState temFiltro={tela.temFiltro} textoVazio={listaDespesas.textoVazio}
                                textoFiltro={listaDespesas.textoFiltro} rotuloNovo={listaDespesas.rotuloNovo}
                                onLimparFiltros={tela.limparFiltros} onNova={tela.abrirNova} />
                        )
                    ) : (
                        <div className="flex flex-1 items-start justify-center rounded-bloco bg-card p-6 text-sm font-semibold text-muted-foreground ring-1 ring-border">
                            {tela.erro ? <p role="status">{listaDespesas.textoErro}</p> : <EsqueletoLinhas linhas={6} className="w-full" />}
                        </div>
                    )}
                </section>

                {resumo && <ListFooter rotulo={listaDespesas.rotuloPaginacao} nomes={listaDespesas.nomesEncontradas}
                    encontradas={resumo.encontradas} pagina={tela.page}
                    totalPaginas={tela.totalPaginas} onPaginaChange={tela.irParaPagina} />}
            </div>

            {desktop.paraBaixar && (
                <ConfirmSettlementModal item={desktop.paraBaixar} hoje={tela.hoje} {...opcoesBaixa("despesa", desktop.paraBaixar)}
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
