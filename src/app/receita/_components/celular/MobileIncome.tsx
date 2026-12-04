import { useState } from "react";
import { DeleteEntrySheet } from "@/components/lancamento/DeleteEntrySheet";
import { useBusca } from "@/lib/hooks/useBusca";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import { ehUmMes } from "@/lib/utils/periodo";
import { useAlturaEstavel } from "@/lib/hooks/useAlturaEstavel";
import { useFiltrosCelular } from "@/lib/hooks/lancamento/useFiltrosCelular";
import type { useReceita } from "../../useReceita";
import { itemParaLancamento, type LinhaLancamento } from "@/lib/utils/listaLancamentos";
import { MobileOverdueNotice } from "@/components/lancamento/lista/celular/MobileOverdueNotice";
import { ConfirmSettlementSheet } from "@/components/lancamento/lista/celular/ConfirmSettlementSheet";
import { EntryDetailsSheet } from "@/components/lancamento/lista/celular/EntryDetailsSheet";
import { FiltersSheet } from "@/components/lancamento/lista/celular/FiltersSheet";
import { PeriodSheet } from "@/components/lancamento/lista/celular/PeriodSheet";
import { MobileEntryList } from "@/components/lancamento/lista/celular/MobileEntryList";
import { MobileStatusFilter } from "@/components/lancamento/lista/celular/MobileStatusFilter";
import { MobileHeader } from "@/components/lancamento/lista/celular/MobileHeader";
import { MobileTotalCard } from "@/components/lancamento/lista/celular/MobileTotalCard";
import { LoadingDots } from "@/components/lancamento/lista/LoadingDots";
import { cn } from "@/lib/utils";
import { detalhesReceitaCelular, filtrosDasReceitasCelular, listaReceitas, opcoesBaixaReceitaCelular, receitasCelular } from "../../configReceita";
import { MobileIncomeRow } from "./MobileIncomeRow";

type Tela = ReturnType<typeof useReceita>;
type FolhaAberta =
    | { tipo: "periodo" | "filtros" }
    | { tipo: "conta"; linha: LinhaLancamento }
    | { tipo: "baixa" | "exclusao"; receita: ItemLista }
    | null;

const botaoLista = "min-h-11 cursor-pointer rounded-full border bg-card px-4 text-sm font-extrabold outline-none focus-visible:ring-2 focus-visible:ring-ring";
const mensagemLista = "rounded-3xl border bg-card p-6 text-center text-sm font-semibold text-muted-foreground";

function useReceitasCelular(tela: Tela) {
    const [folha, setFolha] = useState<FolhaAberta>(null);
    const { abrir: buscar } = useBusca();
    const fechar = () => setFolha(null);
    const abrirConta = (linha: LinhaLancamento) => setFolha({ tipo: "conta", linha });
    const abrirBaixa = (receita: ItemLista) => setFolha({ tipo: "baixa", receita });
    const abrirExclusao = (receita: ItemLista) => setFolha({ tipo: "exclusao", receita });
    const filtros = useFiltrosCelular(tela, fechar);

    function editar(receita: ItemLista) {
        fechar();
        tela.editar(receita);
    }

    return {
        folha, setFolha, fechar, abrirConta, abrirBaixa, abrirExclusao, buscar, editar,
        ...filtros,
    };
}

export function MobileIncome({ tela }: { tela: Tela }) {
    const celular = useReceitasCelular(tela);
    const { folha, fechar, abrirConta, abrirBaixa, limparFiltros } = celular;
    const resumo = tela.erro ? null : tela.resumo;
    const quantidadeAtrasadas = resumo?.atrasadas.quantidade ?? 0;
    const temItens = tela.itens.length > 0;
    // Ao trocar filtro, o resumo some um instante antes de `carregando` ligar.
    const aguardando = !resumo && !tela.erro;
    const carregando = tela.carregando || aguardando;
    const total = useAlturaEstavel<HTMLElement>(aguardando);
    const lista = useAlturaEstavel<HTMLDivElement>(aguardando);

    return (
        <main className="mx-auto max-w-160 space-y-3">
            <MobileHeader ativo="receita" hrefs={tela.hrefsTipos} periodo={tela.periodo}
                filtrosAtivos={celular.filtrosAtivos} onBuscar={celular.buscar}
                onAbrirFiltros={() => celular.setFolha({ tipo: "filtros" })} onAbrirPeriodo={() => celular.setFolha({ tipo: "periodo" })} />
            <MobileTotalCard ref={total} titulo={ehUmMes(tela.periodo) ? receitasCelular.tituloMes : receitasCelular.tituloPeriodo}
                dados={resumo?.periodo} erro={tela.erro} rotulos={receitasCelular.rotulosTotal} classesBarra={receitasCelular.classesBarra} />
            <MobileStatusFilter status={tela.filtroStatus} {...filtrosDasReceitasCelular(resumo?.contagem)} categoria={tela.filtroCategoria}
                atrasadas={tela.verAtrasadas} onStatusChange={tela.setFiltroStatus}
                onRemoverCategoria={() => tela.setFiltroCategoria("todas")} onRemoverAtrasadas={() => tela.setVerAtrasadas(false)} />
            <div ref={lista} className="flex flex-col gap-3">
                {quantidadeAtrasadas > 0 && (
                    <MobileOverdueNotice rotulo={receitasCelular.rotuloAviso} onVer={() => tela.setVerAtrasadas(true)}>
                        {receitasCelular.textoAviso(quantidadeAtrasadas)}
                    </MobileOverdueNotice>
                )}
                <section aria-label={listaReceitas.rotuloLista} aria-busy={carregando} className="flex flex-1 flex-col gap-3">
                    {!tela.erro && temItens && (
                        <MobileEntryList grupos={tela.grupos} hoje={tela.hoje} renderLinha={(linha) => (
                            <MobileIncomeRow linha={linha} onAbrirConta={abrirConta} onReceber={abrirBaixa} />
                        )} />
                    )}
                    {tela.erro && <p role="status" className={mensagemLista}>Não foi possível carregar</p>}
                    {!tela.erro && carregando && (
                        <div className={temItens ? "text-center text-sm text-muted-foreground" : cn(mensagemLista, "flex flex-1 items-start justify-center")}>
                            <LoadingDots />
                        </div>
                    )}
                    {!tela.erro && !carregando && !temItens && (
                        <div className={mensagemLista}>
                            <p>{tela.temFiltro ? receitasCelular.textoFiltro : listaReceitas.textoVazio}</p>
                            <button type="button" className={cn(botaoLista, "mt-3 text-foreground")}
                                onClick={tela.temFiltro ? limparFiltros : tela.abrirNova}>
                                {tela.temFiltro ? "Limpar filtros" : listaReceitas.rotuloNovo}
                            </button>
                        </div>
                    )}
                    {!tela.erro && !carregando && temItens && tela.page < tela.totalPaginas && (
                        <button type="button" className={cn(botaoLista, "mx-auto block")} onClick={tela.verMais}>Ver mais</button>
                    )}
                </section>
            </div>

            {folha?.tipo === "periodo" && (
                <PeriodSheet open periodo={tela.periodo} onAplicar={tela.setPeriodo}
                    onOpenChange={(aberto) => { if (!aberto) fechar(); }} />
            )}
            {folha?.tipo === "filtros" && (
                <FiltersSheet ordem={tela.ordem} categoria={tela.filtroCategoria} categorias={tela.categorias}
                    onFechar={fechar} onAplicar={celular.aplicarFiltros} onLimpar={limparFiltros} />
            )}
            {folha?.tipo === "conta" && (
                <EntryDetailsSheet {...detalhesReceitaCelular(folha.linha)} onFechar={fechar}
                    onEditar={() => celular.editar(folha.linha.item)} onBaixar={() => abrirBaixa(folha.linha.item)}
                    onExcluir={() => celular.abrirExclusao(folha.linha.item)} />
            )}
            {folha?.tipo === "baixa" && (
                <ConfirmSettlementSheet item={folha.receita} {...opcoesBaixaReceitaCelular(folha.receita)} hoje={tela.hoje}
                    onOpenChange={(aberto) => { if (!aberto) fechar(); }}
                    onConfirmar={(data) => tela.baixar(folha.receita, data)} />
            )}
            {folha?.tipo === "exclusao" && (
                <DeleteEntrySheet lancamento={itemParaLancamento(folha.receita, "receita")}
                    onOpenChange={(aberto) => { if (!aberto) fechar(); }}
                    onExcluir={() => tela.excluir(folha.receita)} />
            )}
        </main>
    );
}
