import { DeleteEntrySheet } from "@/components/lancamento/DeleteEntrySheet";
import { useTelaLancamentosCelular } from "@/lib/hooks/lancamento/useTelaLancamentosCelular";
import { itemParaLancamento } from "@/lib/utils/listaLancamentos";
import { MobileOverdueNotice } from "@/components/lancamento/lista/celular/MobileOverdueNotice";
import { ConfirmSettlementSheet } from "@/components/lancamento/lista/celular/ConfirmSettlementSheet";
import { opcoesBaixa } from "@/components/lancamento/lista/opcoesBaixa";
import { EntryDetailsSheet } from "@/components/lancamento/lista/celular/EntryDetailsSheet";
import { FiltersSheet } from "@/components/lancamento/lista/celular/FiltersSheet";
import { PeriodSheet } from "@/components/lancamento/lista/celular/PeriodSheet";
import { MobileEntryList } from "@/components/lancamento/lista/celular/MobileEntryList";
import { MobileStatusFilter } from "@/components/lancamento/lista/celular/MobileStatusFilter";
import { DicasSheet } from "@/components/lancamento/lista/celular/DicasSheet";
import { MobileHeader } from "@/components/lancamento/lista/celular/MobileHeader";
import { MobileTotalCard } from "@/components/lancamento/lista/celular/MobileTotalCard";
import { EsqueletoLinhas } from "@/components/Esqueleto";
import { cn } from "@/lib/utils";
import {
    despesasCelular, detalhesDespesaCelular, filtrosDasDespesasCelular,
    listaDespesas, maiorImpactoDespesa,
} from "../../configDespesa";
import type { useDespesa } from "../../useDespesa";
import { MobileExpenseRow } from "./MobileExpenseRow";

type MobileExpenseProps = { tela: ReturnType<typeof useDespesa> };

const botaoLista = "min-h-11 cursor-pointer rounded-full border bg-card px-4 text-sm font-extrabold outline-none focus-visible:ring-2 focus-visible:ring-ring";
const mensagemLista = "rounded-3xl border bg-card p-6 text-center text-sm font-semibold text-muted-foreground";

export function MobileExpense({ tela }: MobileExpenseProps) {
    const celular = useTelaLancamentosCelular(tela, "despesa");
    const { folha, fechar, abrirConta, abrirBaixa, limparFiltros, resumo, quantidadeAtrasadas, temItens, carregando } = celular;

    return (
        <main className="mx-auto max-w-160 space-y-3">
            <MobileHeader ativo="despesa" hrefs={tela.hrefsTipos} periodo={tela.periodo}
                filtrosAtivos={celular.filtrosAtivos} onBuscar={celular.buscar}
                onAbrirFiltros={celular.abrirFiltros} onAbrirPeriodo={celular.abrirPeriodo} dicas={tela.dicas} dicasEmCaixa={celular.dicasEmCaixa} onAbrirDicas={celular.abrirDicas} adiantar={tela.adiantar} />
            <MobileTotalCard ref={celular.refTotal} titulo={celular.umMes ? despesasCelular.tituloMes : despesasCelular.tituloPeriodo}
                dados={resumo?.periodo} erro={tela.erro} rotulos={despesasCelular.rotulosTotal} classesBarra={despesasCelular.classesBarra}>
                {maiorImpactoDespesa(resumo?.porCategoria[0])}
            </MobileTotalCard>
            <MobileStatusFilter status={tela.filtroStatus} {...filtrosDasDespesasCelular(resumo?.contagem)} categoria={tela.filtroCategoria}
                atrasadas={tela.verAtrasadas} onStatusChange={tela.setFiltroStatus}
                onRemoverCategoria={() => tela.setFiltroCategoria("todas")} onRemoverAtrasadas={() => tela.setVerAtrasadas(false)} />
            <div ref={celular.refLista} className="flex flex-col gap-3">
                {quantidadeAtrasadas > 0 && (
                    <MobileOverdueNotice rotulo={despesasCelular.rotuloAviso} onVer={() => tela.setVerAtrasadas(true)}>
                        {despesasCelular.textoAviso(quantidadeAtrasadas)}
                    </MobileOverdueNotice>
                )}
                <section aria-label={listaDespesas.rotuloLista} aria-busy={carregando} className="flex flex-1 flex-col gap-3">
                    {celular.mostrarItens && (
                        <MobileEntryList grupos={tela.grupos} hoje={tela.hoje} renderLinha={(linha) => (
                            <MobileExpenseRow linha={linha} onAbrirConta={abrirConta} onPagar={abrirBaixa} />
                        )} />
                    )}
                    {tela.erro && <p role="status" className={mensagemLista}>{listaDespesas.textoErro}</p>}
                    {celular.mostrarCarregando && (
                        <div className={temItens ? "px-1 text-muted-foreground" : cn(mensagemLista, "flex flex-1 items-start")}>
                            <EsqueletoLinhas linhas={temItens ? 1 : 5} className="w-full" />
                        </div>
                    )}
                    {celular.mostrarVazio && (
                        <div className={mensagemLista}>
                            <p>{tela.temFiltro ? despesasCelular.textoFiltro : listaDespesas.textoVazio}</p>
                            <button type="button" className={cn(botaoLista, "mt-3 text-foreground")}
                                onClick={tela.temFiltro ? limparFiltros : tela.abrirNova}>
                                {tela.temFiltro ? "Limpar filtros" : listaDespesas.rotuloNovo}
                            </button>
                        </div>
                    )}
                    {celular.mostrarVerMais && (
                        <button type="button" className={cn(botaoLista, "mx-auto block")} onClick={tela.verMais}>Ver mais</button>
                    )}
                </section>
            </div>

            {folha?.tipo === "dicas" && (
                <DicasSheet open tipo="despesa" dicas={tela.dicas} onOpenChange={celular.mudarFolhaAberta} />
            )}
            {folha?.tipo === "periodo" && (
                <PeriodSheet open periodo={tela.periodo} onAplicar={tela.setPeriodo}
                    onOpenChange={celular.mudarFolhaAberta} />
            )}
            {folha?.tipo === "filtros" && (
                <FiltersSheet ordem={tela.ordem} categoria={tela.filtroCategoria} categorias={tela.categorias}
                    onFechar={fechar} onAplicar={celular.aplicarFiltros} onLimpar={limparFiltros} />
            )}
            {folha?.tipo === "conta" && (
                <EntryDetailsSheet {...detalhesDespesaCelular(folha.linha)} onFechar={fechar}
                    onEditar={() => celular.editar(folha.linha.item)} onBaixar={() => abrirBaixa(folha.linha.item)}
                    onExcluir={() => celular.abrirExclusao(folha.linha.item)} />
            )}
            {folha?.tipo === "baixa" && (
                <ConfirmSettlementSheet item={folha.item} {...opcoesBaixa("despesa", folha.item)} hoje={tela.hoje}
                    onOpenChange={celular.mudarFolhaAberta}
                    onConfirmar={(data) => celular.baixar(folha.item, data)} />
            )}
            {folha?.tipo === "exclusao" && (
                <DeleteEntrySheet lancamento={itemParaLancamento(folha.item, "despesa")}
                    onOpenChange={celular.mudarFolhaAberta}
                    onExcluir={() => celular.excluir(folha.item)} />
            )}
        </main>
    );
}
