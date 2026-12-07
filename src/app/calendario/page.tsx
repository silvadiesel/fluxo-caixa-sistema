"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ConfirmSettlementModal } from "@/components/lancamento/lista/ConfirmSettlementModal";
import { LoadingDots } from "@/components/lancamento/lista/LoadingDots";
import { opcoesBaixa } from "@/components/lancamento/lista/opcoesBaixa";
import { useAlturaEstavel } from "@/lib/hooks/useAlturaEstavel";
import { BlocosCalendario } from "./_components/BlocosCalendario";
import { CalendarioHeader } from "./_components/CalendarioHeader";
import { PainelLateral } from "./_components/PainelLateral";
import { MesPequeno } from "./_components/MesPequeno";
import { VisaoDia } from "./_components/VisaoDia";
import { VisaoLista } from "./_components/VisaoLista";
import { VisaoMes } from "./_components/VisaoMes";
import { VisaoSemana } from "./_components/VisaoSemana";
import { VisualizacaoConta } from "./_components/VisualizacaoConta";
import { contaParaItem } from "./calendarioUtils";
import { useCalendario } from "./useCalendario";
import { usePendentesPainel } from "./usePendentesPainel";

export default function CalendarioPage() {
  return (
    <ProtectedRoute>
      <CalendarioTela />
    </ProtectedRoute>
  );
}

type Tela = ReturnType<typeof useCalendario>;

function CalendarioTela() {
  const tela = useCalendario();
  const pendentes = usePendentesPainel(tela.hoje, tela.versaoDados);
  const area = useAlturaEstavel<HTMLElement>(tela.estado === "carregando");
  const itemBaixa = tela.paraBaixar && contaParaItem(tela.paraBaixar);

  return (
    <main className="space-y-3.5">
      <CalendarioHeader textoPeriodo={tela.textoPeriodo} visao={tela.visao} onVisao={tela.setVisao}
        onMover={tela.mover} onHoje={tela.irParaHoje} />

      <BlocosCalendario totais={tela.dados?.totais} erro={tela.estado === "erro"} />

      <div className="grid grid-cols-[minmax(0,1fr)_340px] items-start gap-3.5">
        <section ref={area} aria-label="Contas no calendário" aria-busy={tela.estado === "carregando"}
          className="rounded-bloco bg-card px-4.5 pt-4 pb-4.5 ring-1 ring-border">
          <AreaPrincipal tela={tela} />
        </section>
        {tela.visao === "dia" ? (
          <MesPequeno referencia={tela.referencia} hoje={tela.hoje} contasPorDia={tela.contasPorDia}
            onSelecionarDia={tela.selecionarDia} />
        ) : (
          <PainelLateral aba={tela.aba} onAba={tela.setAba} hoje={tela.hoje} referencia={tela.referencia}
            contasDoDia={tela.contasDoDia} pendentes={pendentes} onAbrir={tela.abrirConta}
            onBaixar={tela.pedirBaixa} onNovo={tela.novo} />
        )}
      </div>

      {tela.contaAberta && (
        <VisualizacaoConta conta={tela.contaAberta} hoje={tela.hoje} onFechar={() => tela.abrirConta(null)}
          onEditar={tela.editar}
          onBaixar={(conta) => {
            tela.abrirConta(null);
            tela.pedirBaixa(conta);
          }} />
      )}
      {itemBaixa && tela.paraBaixar && (
        <ConfirmSettlementModal item={itemBaixa} hoje={tela.hoje} {...opcoesBaixa(tela.paraBaixar.tipo, itemBaixa)}
          onOpenChange={(aberto) => { if (!aberto) tela.pedirBaixa(null); }} onConfirmar={tela.baixar} />
      )}
    </main>
  );
}

function AreaPrincipal({ tela }: { tela: Tela }) {
  if (tela.estado === "erro") {
    return (
      <div className="grid min-h-60 place-items-center content-center gap-3 text-sm font-semibold text-muted-foreground">
        <p>Não foi possível carregar</p>
        <button type="button" onClick={tela.tentarDeNovo}
          className="cursor-pointer rounded-full bg-foreground px-4.25 py-2.75 text-[13.5px] font-extrabold text-white outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Tentar de novo
        </button>
      </div>
    );
  }
  if (tela.estado === "carregando") {
    return <div className="grid min-h-60 place-items-center text-muted-foreground"><LoadingDots /></div>;
  }
  const { visao, referencia, hoje, contasPorDia, selecionarDia, abrirConta, pedirBaixa } = tela;
  if (visao === "semana") {
    return <VisaoSemana referencia={referencia} hoje={hoje} contasPorDia={contasPorDia}
      onSelecionarDia={selecionarDia} onAbrirConta={abrirConta} />;
  }
  if (visao === "dia") {
    return <VisaoDia referencia={referencia} hoje={hoje} contas={tela.contasDoDia}
      onAbrirConta={abrirConta} onBaixar={pedirBaixa} onNovo={tela.novo} />;
  }
  if (visao === "lista") {
    return <VisaoLista referencia={referencia} hoje={hoje} contasPorDia={contasPorDia}
      onAbrirConta={abrirConta} onBaixar={pedirBaixa} />;
  }
  return <VisaoMes referencia={referencia} hoje={hoje} contasPorDia={contasPorDia}
    onSelecionarDia={selecionarDia} onAbrirConta={abrirConta} />;
}
