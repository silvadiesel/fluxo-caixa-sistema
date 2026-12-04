"use client";

import { Suspense } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { DeleteEntryModal } from "@/components/lancamento/DeleteEntryModal";
import { OverdueNotice } from "./_components/OverdueNotice";
import { FiltersBar } from "./_components/FiltersBar";
import { IncomeTotalCard } from "./_components/IncomeTotalCard";
import { IncomeHeader } from "./_components/IncomeHeader";
import { ConfirmReceiptModal } from "./_components/ConfirmReceiptModal";
import { PeriodComparisonCard } from "./_components/PeriodComparisonCard";
import { IncomeSourcesCard } from "./_components/IncomeSourcesCard";
import { EmptyState } from "./_components/EmptyState";
import { IncomeList } from "./_components/IncomeList";
import { ListFooter } from "./_components/ListFooter";
import { LoadingDots } from "./_components/LoadingDots";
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
    const cartoes = useAlturaEstavel<HTMLDivElement>(!resumo && !tela.erro);
    const lista = useAlturaEstavel<HTMLDivElement>(!resumo && !tela.erro);

    return (
        <main className="space-y-3.5">
            <IncomeHeader periodo={tela.periodo} onPeriodoChange={tela.setPeriodo} onNova={tela.abrirNova} />

            <div ref={cartoes} className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-12">
                <IncomeTotalCard umMes={umMes} dados={resumo?.periodo} erro={tela.erro} />
                <IncomeSourcesCard categorias={resumo?.porCategoria} selecionada={tela.filtroCategoria}
                    erro={tela.erro} onSelecionar={tela.setFiltroCategoria} />
                <PeriodComparisonCard umMes={umMes} comparacao={desktop.comparacao} erro={tela.erro} />
            </div>

            <FiltersBar busca={tela.busca} status={tela.filtroStatus} categoria={tela.filtroCategoria}
                categorias={tela.categorias} ordem={tela.ordem} pageSize={tela.pageSize}
                contagem={resumo?.contagem} verAtrasadas={tela.verAtrasadas}
                onBuscaChange={tela.setBusca} onStatusChange={tela.setFiltroStatus}
                onCategoriaChange={tela.setFiltroCategoria} onOrdemChange={tela.setOrdem}
                onPageSizeChange={tela.setPageSize} onRemoverAtrasadas={() => tela.setVerAtrasadas(false)}
            />

            <div ref={lista} className="flex flex-col gap-3.5">
                {resumo && <OverdueNotice atrasadas={resumo.atrasadas} onVerAtrasadas={() => tela.setVerAtrasadas(true)} />}

                <section aria-label="Lista de receitas" aria-busy={!resumo && !tela.erro} className="flex flex-1 flex-col">
                    {resumo ? (
                        tela.itens.length > 0 ? (
                            <IncomeList grupos={tela.grupos} blocos={resumo.blocos} hoje={tela.hoje}
                                onReceber={desktop.selecionarParaBaixar} onEditar={tela.editar} onExcluir={desktop.selecionarParaExcluir}
                            />
                        ) : <EmptyState temFiltro={tela.temFiltro} onLimparFiltros={tela.limparFiltros} onNova={tela.abrirNova} />
                    ) : (
                        <div className="flex flex-1 items-start justify-center rounded-bloco bg-card p-6 text-sm font-semibold text-muted-foreground ring-1 ring-border">
                            {tela.erro ? <p role="status">Não foi possível carregar</p> : <LoadingDots />}
                        </div>
                    )}
                </section>

                {resumo && <ListFooter encontradas={resumo.encontradas} pagina={tela.page}
                    totalPaginas={tela.totalPaginas} onPaginaChange={tela.irParaPagina} />}
            </div>

            {desktop.paraBaixar && (
                <ConfirmReceiptModal receita={desktop.paraBaixar} hoje={tela.hoje}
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
