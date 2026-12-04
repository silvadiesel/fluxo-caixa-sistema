"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { CampoBusca } from "@/components/busca-global/CampoBusca";
import { ConfirmSettlementSheet } from "@/components/lancamento/lista/celular/ConfirmSettlementSheet";
import { Balanca } from "./_components/Balanca";
import { BlocoTotal } from "./_components/BlocoTotal";
import { ContraMesAnterior } from "./_components/ContraMesAnterior";
import { ProximosVencimentos } from "./_components/ProximosVencimentos";
import { SeisMeses } from "./_components/SeisMeses";
import { EntrouSaiu } from "./_components/celular/EntrouSaiu";
import { FileiraTotais } from "./_components/celular/FileiraTotais";
import { TopoSaldo } from "./_components/celular/TopoSaldo";
import { UltimasAtividades } from "./_components/celular/UltimasAtividades";
import { VencimentosCelular } from "./_components/celular/VencimentosCelular";
import { opcoesBaixaDespesaCelular } from "./despesa/configDespesa";
import { opcoesBaixaReceitaCelular } from "./receita/configReceita";
import { useTelaInicial } from "./useTelaInicial";

export default function HomePage() {
    const t = useTelaInicial();
    const { resumo, erro, totais, itemBaixa } = t;

    return (
        <ProtectedRoute>
            <main>
                <div className="hidden grid-cols-12 content-start gap-3.5 lg:grid">
                    <header className="col-span-12 flex items-center gap-3.5 px-1.5 pt-0.5">
                        <h1 className="font-titulo text-2xl font-extrabold tracking-[-0.02em]">Olá, {t.nome}</h1>
                        <p className="text-[12.5px] font-semibold opacity-68">
                            Visão geral do seu fluxo de caixa em {t.mesNome}
                        </p>
                        <CampoBusca />
                    </header>

                    <Balanca resumo={resumo} erro={erro} saldoMes={t.saldoMes} hoje={t.hoje} onNovo={t.abrirNovo} />

                    <BlocoTotal rotulo="A receber" {...totais.aReceber} />
                    <BlocoTotal rotulo="A pagar" {...totais.aPagar} />
                    <BlocoTotal rotulo="Saldo previsto" {...totais.saldoPrevisto} />
                    <ContraMesAnterior
                        mesAnteriorNome={t.mesAnteriorNome}
                        variacaoEntradas={t.variacaoEntradas}
                        variacaoSaidas={t.variacaoSaidas}
                        diferencaSaldo={t.diferencaSaldo}
                        erro={erro}
                    />

                    <ProximosVencimentos itens={resumo?.proximosVencimentos} hoje={t.hoje} erro={erro} />
                    <SeisMeses meses={resumo?.seisMeses} erro={erro} />
                </div>

                <div className="lg:hidden">
                    <TopoSaldo
                        nome={t.nome}
                        mesNome={t.mesNome}
                        mesAnteriorNome={t.mesAnteriorNome}
                        saldoMes={resumo ? t.saldoMes : null}
                        diferencaSaldo={t.diferencaSaldo}
                        erro={erro}
                        onAbrirBusca={t.abrirBusca}
                    />
                    <div className="mx-auto flex max-w-160 flex-col gap-3">
                        <EntrouSaiu
                            entradas={resumo?.entradas}
                            saidas={resumo?.saidas}
                            variacaoEntradas={t.variacaoEntradas}
                            variacaoSaidas={t.variacaoSaidas}
                            erro={erro}
                        />
                        <FileiraTotais
                            aReceber={resumo?.aReceber}
                            aPagar={resumo?.aPagar}
                            saldoPrevisto={resumo ? t.saldoPrevisto : null}
                            erro={erro}
                        />
                        <VencimentosCelular itens={resumo?.proximosVencimentos} hoje={t.hoje} erro={erro} onBaixar={t.abrirBaixa} />
                        <UltimasAtividades itens={resumo?.ultimasAtividades} hoje={t.hoje} erro={erro} />
                    </div>
                    {itemBaixa && (
                        <ConfirmSettlementSheet
                            item={itemBaixa}
                            {...(itemBaixa.tipo === "receita" ? opcoesBaixaReceitaCelular(itemBaixa) : opcoesBaixaDespesaCelular(itemBaixa))}
                            hoje={t.hoje}
                            onOpenChange={(aberto) => { if (!aberto) t.fecharBaixa(); }}
                            onConfirmar={t.baixar}
                        />
                    )}
                </div>
            </main>
        </ProtectedRoute>
    );
}
