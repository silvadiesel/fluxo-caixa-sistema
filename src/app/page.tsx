"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { CampoBusca } from "@/components/busca-global/CampoBusca";
import { useBusca } from "@/lib/hooks/useBusca";
import { moeda, textoPendentes } from "@/lib/utils/resumoUtils";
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
    const { abrir: abrirBusca } = useBusca();
    const { resumo, erro } = t;
    const semDados = erro ? "Não foi possível carregar" : "";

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

                    <BlocoTotal
                        rotulo="A receber"
                        valor={resumo ? moeda(resumo.aReceber.valor) : "—"}
                        texto={resumo ? textoPendentes("receita", resumo.aReceber) : semDados}
                    />
                    <BlocoTotal
                        rotulo="A pagar"
                        valor={resumo ? moeda(resumo.aPagar.valor) : "—"}
                        texto={resumo ? textoPendentes("despesa", resumo.aPagar) : semDados}
                    />
                    <BlocoTotal
                        rotulo="Saldo previsto"
                        valor={resumo ? moeda(t.saldoPrevisto) : "—"}
                        texto={erro ? semDados : "se tudo que está pendente for pago e recebido"}
                    />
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
                        onAbrirBusca={abrirBusca}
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
                        <VencimentosCelular itens={resumo?.proximosVencimentos} hoje={t.hoje} erro={erro} />
                        <UltimasAtividades itens={resumo?.ultimasAtividades} hoje={t.hoje} erro={erro} />
                    </div>
                </div>
            </main>
        </ProtectedRoute>
    );
}
