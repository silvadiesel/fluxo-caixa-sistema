"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { CampoBusca } from "@/components/busca-global/CampoBusca";
import { ConfirmSettlementSheet } from "@/components/lancamento/lista/celular/ConfirmSettlementSheet";
import { opcoesBaixa } from "@/components/lancamento/lista/opcoesBaixa";
import { Calendar } from "lucide-react";
import { useTelaLarga } from "@/lib/hooks/useTelaLarga";
import { Balanca } from "./_components/Balanca";
import { BarraPendentes } from "./_components/BarraPendentes";
import { BlocoTotal } from "./_components/BlocoTotal";
import { CamadasGuardado } from "./_components/CamadasGuardado";
import { ContraMesAnterior } from "./_components/ContraMesAnterior";
import { CartaoGuardado, FaixaGuardado } from "./_components/FaixaGuardado";
import { ProximosVencimentos } from "./_components/ProximosVencimentos";
import { SeisMeses } from "./_components/SeisMeses";
import { EntrouSaiu } from "./_components/celular/EntrouSaiu";
import { FileiraTotais } from "./_components/celular/FileiraTotais";
import { TopoSaldo } from "./_components/celular/TopoSaldo";
import { UltimasAtividades } from "./_components/celular/UltimasAtividades";
import { VencimentosCelular } from "./_components/celular/VencimentosCelular";
import { useGuardado } from "./useGuardado";
import { useTelaInicial } from "./useTelaInicial";

export default function HomePage() {
    const t = useTelaInicial();
    const { resumo, erro, totais, itemBaixa } = t;
    const guardado = useGuardado(t.hoje);
    const larga = useTelaLarga();

    return (
        <ProtectedRoute>
            <main>
                <div className="hidden grid-cols-12 content-start gap-3.5 lg:grid">
                    <header className="col-span-12 flex items-center gap-3.5 px-1.5 pt-0.5">
                        <h1 className="font-titulo text-2xl font-extrabold tracking-[-0.02em]">Olá, {t.nome}</h1>
                        <p className="inline-flex items-center gap-1.75 rounded-full bg-card px-3.25 py-1.75 text-[13px] font-extrabold ring-1 ring-border">
                            <Calendar aria-hidden className="size-3.75 text-muted-foreground" />
                            {t.mesRotulo}
                        </p>
                        <CampoBusca />
                    </header>

                    <Balanca resumo={resumo} erro={erro} carregando={t.carregando} saldoMes={t.saldoMes} hoje={t.hoje} onNovo={t.abrirNovo} />

                    <BlocoTotal rotulo="A receber" {...totais.aReceber} carregando={t.carregando} />
                    <BlocoTotal rotulo="A pagar" {...totais.aPagar} carregando={t.carregando} />
                    <BlocoTotal rotulo="Saldo previsto" {...totais.saldoPrevisto} carregando={t.carregando}>
                        {t.barraPendentes && <BarraPendentes {...t.barraPendentes} />}
                    </BlocoTotal>
                    <ContraMesAnterior
                        variacaoEntradas={t.variacaoEntradas}
                        variacaoSaidas={t.variacaoSaidas}
                        diferencaSaldo={t.diferencaSaldo}
                        erro={erro}
                        carregando={t.carregando}
                    />

                    <ProximosVencimentos itens={resumo?.proximosVencimentos} hoje={t.hoje} erro={erro} carregando={t.carregando} />
                    <SeisMeses meses={resumo?.seisMeses} erro={erro} carregando={t.carregando} />
                    {guardado.visivel && (
                        <FaixaGuardado total={guardado.resumo.total} destaque={guardado.resumo.destaque}
                            investimentos={guardado.investimentos} onAbrir={guardado.painel.abrir} />
                    )}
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
                            negativo={totais.saldoPrevisto.negativo}
                            selosReceber={totais.aReceber.selos}
                            selosPagar={totais.aPagar.selos}
                            barra={t.barraPendentes}
                            erro={erro}
                            carregando={t.carregando}
                        />
                        <VencimentosCelular itens={resumo?.proximosVencimentos} hoje={t.hoje} erro={erro} carregando={t.carregando} onBaixar={t.abrirBaixa} />
                        <UltimasAtividades itens={resumo?.ultimasAtividades} hoje={t.hoje} erro={erro} carregando={t.carregando} />
                        {guardado.visivel && (
                            <CartaoGuardado total={guardado.resumo.total} destaque={guardado.resumo.destaque} onAbrir={guardado.painel.abrir} />
                        )}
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
                {guardado.visivel && <CamadasGuardado guardado={guardado} larga={larga} />}
            </main>
        </ProtectedRoute>
    );
}
