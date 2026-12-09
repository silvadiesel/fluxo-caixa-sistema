"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { CampoBusca } from "@/components/busca-global/CampoBusca";
import { ConfirmSettlementSheet } from "@/components/lancamento/lista/celular/ConfirmSettlementSheet";
import { opcoesBaixa } from "@/components/lancamento/lista/opcoesBaixa";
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

                    <Balanca resumo={resumo} erro={erro} carregando={t.carregando} saldoMes={t.saldoMes} hoje={t.hoje} onNovo={t.abrirNovo} />

                    <BlocoTotal rotulo="A receber" {...totais.aReceber} carregando={t.carregando} />
                    <BlocoTotal rotulo="A pagar" {...totais.aPagar} carregando={t.carregando} />
                    <BlocoTotal rotulo="Saldo previsto" {...totais.saldoPrevisto} carregando={t.carregando} />
                    <ContraMesAnterior
                        mesAnteriorNome={t.mesAnteriorNome}
                        variacaoEntradas={t.variacaoEntradas}
                        variacaoSaidas={t.variacaoSaidas}
                        diferencaSaldo={t.diferencaSaldo}
                        erro={erro}
                        carregando={t.carregando}
                    />

                    <ProximosVencimentos itens={resumo?.proximosVencimentos} hoje={t.hoje} erro={erro} carregando={t.carregando} />
                    <SeisMeses meses={resumo?.seisMeses} erro={erro} carregando={t.carregando} />
                </div>

                <div className="lg:hidden">
                    <TopoSaldo
                        nome={t.nome}
                        mesNome={t.mesNome}
                        mesAnteriorNome={t.mesAnteriorNome}
                        saldoMes={resumo ? t.saldoMes : null}
                        diferencaSaldo={t.diferencaSaldo}
                        erro={erro}
                        carregando={t.carregando}
                        onAbrirBusca={t.abrirBusca}
                        adiantar={t.adiantar}
                    />
                    <div className="mx-auto flex max-w-160 flex-col gap-3">
                        <EntrouSaiu
                            entradas={resumo?.entradas}
                            saidas={resumo?.saidas}
                            variacaoEntradas={t.variacaoEntradas}
                            variacaoSaidas={t.variacaoSaidas}
                            erro={erro}
                            carregando={t.carregando}
                        />
                        <FileiraTotais
                            aReceber={resumo?.aReceber}
                            aPagar={resumo?.aPagar}
                            saldoPrevisto={resumo ? t.saldoPrevisto : null}
                            erro={erro}
                            carregando={t.carregando}
                        />
                        <VencimentosCelular itens={resumo?.proximosVencimentos} hoje={t.hoje} erro={erro} carregando={t.carregando} onBaixar={t.abrirBaixa} />
                        <UltimasAtividades itens={resumo?.ultimasAtividades} hoje={t.hoje} erro={erro} carregando={t.carregando} />
                    </div>
                    {itemBaixa && (
                        <ConfirmSettlementSheet
                            item={itemBaixa}
                            {...opcoesBaixa(itemBaixa.tipo, itemBaixa)}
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
