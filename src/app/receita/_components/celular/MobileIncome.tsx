import { useState } from "react";
import { DeleteEntrySheet } from "@/components/lancamento/DeleteEntrySheet";
import { useBusca } from "@/lib/hooks/useBusca";
import type { OrdemLista } from "@/lib/types/receitaLista.types";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { ehUmMes } from "@/lib/utils/periodo";
import { useAlturaEstavel } from "../../useAlturaEstavel";
import type { useReceita } from "../../useReceita";
import { receitaParaLancamento } from "../../utils";
import { MobileOverdueNotice } from "./MobileOverdueNotice";
import { ConfirmReceiptSheet } from "./ConfirmReceiptSheet";
import { IncomeDetailsSheet } from "./IncomeDetailsSheet";
import { FiltersSheet } from "./FiltersSheet";
import { PeriodSheet } from "./PeriodSheet";
import { MobileIncomeList } from "./MobileIncomeList";
import { MobileStatusFilter } from "./MobileStatusFilter";
import { MobileHeader } from "./MobileHeader";
import { MobileTotalCard } from "./MobileTotalCard";
import { LoadingDots } from "../LoadingDots";

type Tela = ReturnType<typeof useReceita>;
type FolhaAberta =
    | { tipo: "periodo" | "filtros" }
    | { tipo: "conta" | "baixa" | "exclusao"; receita: ReceitaDadosUI }
    | null;

const botaoLista = "min-h-11 cursor-pointer rounded-full border bg-card px-4 text-sm font-extrabold outline-none focus-visible:ring-2 focus-visible:ring-ring";
const mensagemLista = "rounded-3xl border bg-card p-6 text-center text-sm font-semibold text-muted-foreground";

function useReceitasCelular(tela: Tela) {
    const [folha, setFolha] = useState<FolhaAberta>(null);
    const { abrir: buscar } = useBusca();
    const fechar = () => setFolha(null);
    const abrirConta = (receita: ReceitaDadosUI) => setFolha({ tipo: "conta", receita });
    const abrirBaixa = (receita: ReceitaDadosUI) => setFolha({ tipo: "baixa", receita });
    const abrirExclusao = (receita: ReceitaDadosUI) => setFolha({ tipo: "exclusao", receita });
    const filtrosAtivos = Number(tela.ordem !== "hoje") + Number(tela.filtroCategoria !== "todas");

    function editar(receita: ReceitaDadosUI) {
        fechar();
        tela.editar(receita);
    }

    function limparFiltros() {
        tela.limparFiltros();
        if (tela.ordem !== "hoje") tela.setOrdem("hoje");
        fechar();
    }

    function aplicarFiltros(ordem: OrdemLista, categoria: string) {
        if (ordem !== tela.ordem) tela.setOrdem(ordem);
        if (categoria !== tela.filtroCategoria) tela.setFiltroCategoria(categoria);
        fechar();
    }

    return {
        folha, setFolha, fechar, abrirConta, abrirBaixa, abrirExclusao, buscar, editar,
        filtrosAtivos, limparFiltros, aplicarFiltros,
    };
}

export function MobileIncome({ tela }: { tela: Tela }) {
    const celular = useReceitasCelular(tela);
    const { folha, fechar, abrirConta, abrirBaixa, limparFiltros } = celular;
    const resumo = tela.erro ? null : tela.resumo;
    const temItens = tela.itens.length > 0;
    // Ao trocar filtro, o resumo some um instante antes de `carregando` ligar.
    const aguardando = !resumo && !tela.erro;
    const carregando = tela.carregando || aguardando;
    const total = useAlturaEstavel<HTMLElement>(aguardando);
    const lista = useAlturaEstavel<HTMLDivElement>(aguardando);

    return (
        <main className="mx-auto max-w-160 space-y-3">
            <MobileHeader periodo={tela.periodo} filtrosAtivos={celular.filtrosAtivos} onBuscar={celular.buscar}
                onAbrirFiltros={() => celular.setFolha({ tipo: "filtros" })} onAbrirPeriodo={() => celular.setFolha({ tipo: "periodo" })} />
            <MobileTotalCard ref={total} umMes={ehUmMes(tela.periodo)} dados={resumo?.periodo} erro={tela.erro} />
            <MobileStatusFilter status={tela.filtroStatus} contagem={resumo?.contagem} categoria={tela.filtroCategoria}
                atrasadas={tela.verAtrasadas} onStatusChange={tela.setFiltroStatus}
                onRemoverCategoria={() => tela.setFiltroCategoria("todas")} onRemoverAtrasadas={() => tela.setVerAtrasadas(false)} />
            <div ref={lista} className="flex flex-col gap-3">
                {resumo && <MobileOverdueNotice atrasadas={resumo.atrasadas} onVer={() => tela.setVerAtrasadas(true)} />}
                <section aria-label="Lista de receitas" aria-busy={carregando} className="flex flex-1 flex-col gap-3">
                    {!tela.erro && temItens && (
                        <MobileIncomeList grupos={tela.grupos} hoje={tela.hoje} onAbrirConta={abrirConta} onReceber={abrirBaixa} />
                    )}
                    {tela.erro && <p role="status" className={mensagemLista}>Não foi possível carregar</p>}
                    {!tela.erro && carregando && (
                        <div className={temItens ? "text-center text-sm text-muted-foreground" : `${mensagemLista} flex flex-1 items-start justify-center`}>
                            <LoadingDots />
                        </div>
                    )}
                    {!tela.erro && !carregando && !temItens && (
                        <div className={mensagemLista}>
                            <p>{tela.temFiltro ? "Nenhum lançamento com esses filtros." : "Nenhuma receita neste período."}</p>
                            <button type="button" className={`${botaoLista} mt-3 text-foreground`}
                                onClick={tela.temFiltro ? limparFiltros : tela.abrirNova}>
                                {tela.temFiltro ? "Limpar filtros" : "+ Nova receita"}
                            </button>
                        </div>
                    )}
                    {!tela.erro && !carregando && temItens && tela.page < tela.totalPaginas && (
                        <button type="button" className={`${botaoLista} mx-auto block`} onClick={tela.verMais}>Ver mais</button>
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
                <IncomeDetailsSheet receita={folha.receita} hoje={tela.hoje} onFechar={fechar}
                    onEditar={() => celular.editar(folha.receita)} onReceber={() => abrirBaixa(folha.receita)}
                    onExcluir={() => celular.abrirExclusao(folha.receita)} />
            )}
            {folha?.tipo === "baixa" && (
                <ConfirmReceiptSheet receita={folha.receita} hoje={tela.hoje} onFechar={fechar}
                    onConfirmar={(data) => tela.receber(folha.receita, data)} />
            )}
            {folha?.tipo === "exclusao" && (
                <DeleteEntrySheet lancamento={receitaParaLancamento(folha.receita)}
                    onOpenChange={(aberto) => { if (!aberto) fechar(); }}
                    onExcluir={() => tela.excluir(folha.receita)} />
            )}
        </main>
    );
}
