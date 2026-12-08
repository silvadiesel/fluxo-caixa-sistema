"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ConfirmSettlementModal } from "@/components/lancamento/lista/ConfirmSettlementModal";
import { LoadingDots } from "@/components/lancamento/lista/LoadingDots";
import { opcoesBaixa } from "@/components/lancamento/lista/opcoesBaixa";
import { useAlturaEstavel } from "@/lib/hooks/useAlturaEstavel";
import { useTelaLarga } from "@/lib/hooks/useTelaLarga";
import { AgendaCelular } from "./_components/celular/AgendaCelular";
import { BlocosCalendario } from "./_components/BlocosCalendario";
import { CalendarioHeader } from "./_components/CalendarioHeader";
import { ListaDoDia } from "./_components/ListaDoDia";
import { PainelLateral } from "./_components/PainelLateral";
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
  const telaLarga = useTelaLarga();
  return telaLarga ? <CalendarioComputador tela={tela} /> : <AgendaCelular tela={tela} />;
}

function CalendarioComputador({ tela }: { tela: Tela }) {
  const pendentes = usePendentesPainel(tela.hoje, tela.versaoDados, tela.aba === "pendentes");
  const area = useAlturaEstavel<HTMLElement>(tela.estado === "carregando");
  const itemBaixa = tela.paraBaixar && contaParaItem(tela.paraBaixar);

  return (
    <main className="space-y-3.5 xl:flex xl:h-full xl:flex-col">
      <CalendarioHeader textoPeriodo={tela.textoPeriodo} visao={tela.visao} onVisao={tela.setVisao}
        onMover={tela.mover} onHoje={tela.irParaHoje} />

      <BlocosCalendario totais={tela.dados?.totais} erro={tela.estado === "erro"} />

      {/* Abaixo de 1280px o painel desce para baixo do calendário: ao lado, a grade fica estreita e corta os valores.
          De 1280px para cima o calendário vai até o pé da tela e fica nessa altura; o que não cabe rola dentro dele. */}
      <div className="grid grid-cols-1 items-start gap-3.5 xl:min-h-0 xl:flex-1 xl:grid-cols-[minmax(0,1fr)_340px] xl:grid-rows-[minmax(0,1fr)]">
        <section ref={area} aria-label="Contas no calendário" aria-busy={tela.estado === "carregando"}
          className="rounded-bloco bg-card px-4.5 pt-4 pb-4.5 ring-1 ring-border xl:flex xl:h-full xl:flex-col xl:overflow-y-auto">
          <AreaPrincipal tela={tela} />
        </section>
        <PainelLateral aba={tela.aba} onAba={tela.setAba} estado={tela.estado} hoje={tela.hoje} referencia={tela.referencia}
          dia={tela.diaSelecionado} pendentes={pendentes} onAbrir={tela.abrirConta}
          onBaixar={tela.pedirBaixa} onNovo={tela.novo} />
      </div>

      {tela.contaAberta && (
        <VisualizacaoConta conta={tela.contaAberta} onFechar={() => tela.abrirConta(null)}
          onEditar={tela.editar}
          onBaixar={(conta) => {
            tela.abrirConta(null);
            tela.pedirBaixa(conta);
          }} />
      )}
      {tela.listaAberta && (
        <ListaDoDia {...tela.listaAberta} hoje={tela.hoje} onFechar={() => tela.abrirLista(null)}
          onAbrir={(conta) => {
            tela.abrirLista(null);
            tela.abrirConta(conta);
          }}
          onBaixar={(conta) => {
            tela.abrirLista(null);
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
      <div className="grid min-h-60 place-items-center content-center gap-3 xl:flex-1 text-sm font-semibold text-muted-foreground">
        <p>Não foi possível carregar</p>
        <button type="button" onClick={tela.tentarDeNovo}
          className="cursor-pointer rounded-full bg-foreground px-4.25 py-2.75 text-[13.5px] font-extrabold text-white outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Tentar de novo
        </button>
      </div>
    );
  }
  if (tela.estado === "carregando") {
    return <div className="grid min-h-60 place-items-center text-muted-foreground xl:flex-1"><LoadingDots /></div>;
  }
  const { visao, referencia, hoje, selecionarDia, abrirConta, abrirLista, pedirBaixa } = tela;
  if (visao === "semana") {
    return <VisaoSemana referencia={referencia} hoje={hoje} semana={tela.semana}
      onSelecionarDia={selecionarDia} onAbrirConta={abrirConta} />;
  }
  if (visao === "lista") {
    return <VisaoLista hoje={hoje} dias={tela.lista} onAbrirConta={abrirConta} onBaixar={pedirBaixa} />;
  }
  return <VisaoMes referencia={referencia} hoje={hoje} diaDe={tela.diaDe}
    onSelecionarDia={selecionarDia} onAbrirConta={abrirConta} onAbrirLista={abrirLista} />;
}
