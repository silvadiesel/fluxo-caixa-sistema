"use client";

import { Suspense, useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { ehUmMes } from "@/lib/utils/periodo";
import { AvisoAtrasadas } from "./_components/AvisoAtrasadas";
import { BarraFiltros } from "./_components/BarraFiltros";
import { BlocoReceitasMes } from "./_components/BlocoReceitasMes";
import { CabecalhoReceitas } from "./_components/CabecalhoReceitas";
import { ConfirmarRecebimento } from "./_components/ConfirmarRecebimento";
import { ContraPeriodo } from "./_components/ContraPeriodo";
import { DeOndeVem } from "./_components/DeOndeVem";
import { EstadoVazio } from "./_components/EstadoVazio";
import { ListaReceitas } from "./_components/ListaReceitas";
import { RodapeLista } from "./_components/RodapeLista";
import { useReceita } from "./useReceita";

export default function ReceitaPage() {
    return (
        <Suspense fallback={null}>
            <ProtectedRoute>
                <ReceitaConteudo />
            </ProtectedRoute>
        </Suspense>
    );
}

function ReceitaConteudo() {
    const tela = useReceita();
    const [receitaParaReceber, setReceitaParaReceber] = useState<ReceitaDadosUI | null>(null);
    const resumo = tela.erro ? null : tela.resumo;
    const umMes = ehUmMes(tela.periodo);

    return (
        <main className="space-y-3.5">
            <CabecalhoReceitas periodo={tela.periodo} onPeriodoChange={tela.setPeriodo} onNova={tela.abrirNova} />

            <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-12">
                <BlocoReceitasMes umMes={umMes} dados={resumo?.periodo} erro={tela.erro} />
                <DeOndeVem categorias={resumo?.porCategoria} selecionada={tela.filtroCategoria}
                    erro={tela.erro} onSelecionar={tela.setFiltroCategoria} />
                <ContraPeriodo umMes={umMes} ultimoMes={tela.periodo.ate} comparacao={resumo?.comparacao}
                    meses={resumo?.seisMeses} erro={tela.erro} />
            </div>

            <BarraFiltros busca={tela.busca} status={tela.filtroStatus} categoria={tela.filtroCategoria}
                categorias={tela.categorias} ordem={tela.ordem} pageSize={tela.pageSize}
                contagem={resumo?.contagem} verAtrasadas={tela.verAtrasadas}
                onBuscaChange={tela.setBusca} onStatusChange={tela.setFiltroStatus}
                onCategoriaChange={tela.setFiltroCategoria} onOrdemChange={tela.setOrdem}
                onPageSizeChange={tela.setPageSize} onRemoverAtrasadas={() => tela.setVerAtrasadas(false)}
            />

            {resumo && <AvisoAtrasadas atrasadas={resumo.atrasadas} onVerAtrasadas={() => tela.setVerAtrasadas(true)} />}

            <section aria-label="Lista de receitas" aria-busy={!resumo && !tela.erro}>
                {resumo ? (
                    tela.itens.length > 0 ? (
                        <ListaReceitas grupos={tela.grupos} blocos={resumo.blocos} hoje={tela.hoje}
                            onReceber={setReceitaParaReceber} onEditar={tela.editar} onExcluir={tela.excluir}
                        />
                    ) : <EstadoVazio temFiltro={tela.temFiltro} onLimparFiltros={tela.limparFiltros} onNova={tela.abrirNova} />
                ) : (
                    <p role="status" className="rounded-bloco bg-card p-6 text-center text-sm font-semibold text-muted-foreground ring-1 ring-border">
                        {tela.erro ? "Não foi possível carregar" : "Carregando…"}
                    </p>
                )}
            </section>

            {resumo && <RodapeLista encontradas={resumo.encontradas} pagina={tela.page}
                totalPaginas={tela.totalPaginas} onPaginaChange={tela.irParaPagina} />}

            {receitaParaReceber && (
                <ConfirmarRecebimento receita={receitaParaReceber} hoje={tela.hoje}
                    onOpenChange={(aberto) => { if (!aberto) setReceitaParaReceber(null); }}
                    onConfirmar={(data) => tela.receber(receitaParaReceber, data)}
                />
            )}
        </main>
    );
}
