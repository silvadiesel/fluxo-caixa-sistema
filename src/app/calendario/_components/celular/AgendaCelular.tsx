"use client";

import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { DeleteEntrySheet } from "@/components/lancamento/DeleteEntrySheet";
import { ConfirmSettlementSheet } from "@/components/lancamento/lista/celular/ConfirmSettlementSheet";
import { EntryDetailsSheet } from "@/components/lancamento/lista/celular/EntryDetailsSheet";
import { LoadingDots } from "@/components/lancamento/lista/LoadingDots";
import { opcoesBaixa } from "@/components/lancamento/lista/opcoesBaixa";
import { FolhaNovoLancamento } from "@/components/navegacao/FolhaNovoLancamento";
import { useAlturaEstavel } from "@/lib/hooks/useAlturaEstavel";
import { cn } from "@/lib/utils";
import { itemParaLancamento } from "@/lib/utils/listaLancamentos";
import { moedaInteira } from "@/lib/utils/resumoUtils";
import { contaParaItem } from "../../calendarioUtils";
import { useAgendaCelular } from "../../useAgendaCelular";
import type { useCalendario } from "../../useCalendario";
import { detalhesContaCelular } from "./detalhesContaCelular";
import { FolhaAtrasadas } from "./FolhaAtrasadas";
import { FolhaDia } from "./FolhaDia";
import { GradeAgenda } from "./GradeAgenda";

type AgendaCelularProps = { tela: ReturnType<typeof useCalendario> };

const foco = "outline-none focus-visible:ring-2 focus-visible:ring-ring";
const redondo = cn("grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border bg-card", foco);
const bloco = "@container min-w-0 flex-1 rounded-[14px] px-3 py-2 text-left text-[11.5px] font-bold text-[#55607a]";
// Na casa do milhão, três blocos lado a lado em 390px: a fonte acompanha a largura para o valor caber inteiro.
const valorBloco = "block font-titulo text-[clamp(12px,15cqi,15px)] font-extrabold whitespace-nowrap text-foreground tabular-nums";

/** A Agenda do celular e do tablet em pé: só o mês, com as folhas do dia, das atrasadas e da conta. */
export function AgendaCelular({ tela }: AgendaCelularProps) {
    const agenda = useAgendaCelular(tela);
    const { folha, totais } = agenda;
    const carregando = tela.estado === "carregando";
    const area = useAlturaEstavel<HTMLDivElement>(carregando);
    const itemBaixa = tela.paraBaixar && contaParaItem(tela.paraBaixar);
    const valor = (v: number | undefined) => (totais ? moedaInteira(v) : tela.estado === "erro" ? "—" : <LoadingDots />);

    return (
        <main className="mx-auto max-w-160">
            <div className="mb-4 flex items-center gap-2.5">
                <h1 className="mr-auto font-titulo text-[26px] leading-tight font-extrabold tracking-[-0.03em]">Agenda</h1>
                <button type="button" aria-label="Buscar em tudo" className={redondo} onClick={agenda.buscar}>
                    <Search aria-hidden className="size-4.5" />
                </button>
            </div>

            <div className="mb-2.5 flex items-center justify-between px-0.5">
                <button type="button" aria-label="Mês anterior" className={redondo} onClick={() => tela.mover(-1)}>
                    <ChevronLeft aria-hidden className="size-4.5" />
                </button>
                <h2 className="font-titulo text-[17px] font-extrabold">{tela.textoPeriodo}</h2>
                <button type="button" aria-label="Próximo mês" className={redondo} onClick={() => tela.mover(1)}>
                    <ChevronRight aria-hidden className="size-4.5" />
                </button>
            </div>

            <section aria-label="Totais" className="mb-3 flex gap-2">
                <p className={cn(bloco, "bg-coral")}><span>A pagar</span>{" "}<b className={valorBloco}>{valor(totais?.aPagar)}</b></p>
                <p className={cn(bloco, "bg-lima")}><span>A receber</span>{" "}<b className={valorBloco}>{valor(totais?.aReceber)}</b></p>
                {agenda.emAtraso && agenda.emAtraso.quantidade > 0 && (
                    <button type="button" aria-haspopup="dialog" onClick={agenda.abrirAtrasadas}
                        className={cn(bloco, "cursor-pointer bg-card ring-1 ring-border", foco)}>
                        Em atraso · {agenda.emAtraso.quantidade}{" "}
                        <b className={valorBloco}>{moedaInteira(agenda.emAtraso.valor)}</b>
                    </button>
                )}
            </section>

            <div ref={area} aria-busy={carregando} className="rounded-bloco bg-card px-1 pt-3.5 pb-3 ring-1 ring-border">
                {tela.estado === "erro" ? (
                    <div className="grid min-h-60 place-items-center content-center gap-3 text-sm font-semibold text-muted-foreground">
                        <p>Não foi possível carregar</p>
                        <button type="button" onClick={tela.tentarDeNovo}
                            className={cn("min-h-11 cursor-pointer rounded-full bg-foreground px-4.25 text-[13.5px] font-extrabold text-white", foco)}>
                            Tentar de novo
                        </button>
                    </div>
                ) : carregando ? (
                    <div className="grid min-h-60 place-items-center text-muted-foreground"><LoadingDots /></div>
                ) : (
                    <GradeAgenda referencia={tela.referencia} hoje={tela.hoje} contasPorDia={tela.contasPorDia}
                        onAbrirDia={agenda.abrirDia} />
                )}
            </div>

            {folha?.tipo === "dia" && (
                <FolhaDia data={folha.data} hoje={tela.hoje} contas={agenda.contasDoDiaAberto}
                    onOpenChange={agenda.mudarFolhaAberta} onAbrirConta={agenda.abrirConta} onBaixar={agenda.pedirBaixa}
                    onLancar={() => agenda.lancarNoDia(folha.data)} />
            )}
            {folha?.tipo === "atrasadas" && (
                <FolhaAtrasadas {...agenda.atrasadas} hoje={tela.hoje}
                    onOpenChange={agenda.mudarFolhaAberta} onBaixar={agenda.pedirBaixa} />
            )}
            <FolhaNovoLancamento open={folha?.tipo === "novo"} onOpenChange={agenda.mudarFolhaAberta}
                dataInicial={folha?.tipo === "novo" ? folha.data : undefined} />

            {tela.contaAberta && (
                <EntryDetailsSheet {...detalhesContaCelular(tela.contaAberta, tela.hoje)}
                    onFechar={() => tela.abrirConta(null)}
                    onEditar={() => tela.editar(tela.contaAberta!)}
                    onBaixar={() => {
                        tela.abrirConta(null);
                        tela.pedirBaixa(tela.contaAberta);
                    }}
                    onExcluir={() => {
                        tela.abrirConta(null);
                        tela.pedirExclusao(tela.contaAberta);
                    }} />
            )}
            {itemBaixa && tela.paraBaixar && (
                <ConfirmSettlementSheet item={itemBaixa} hoje={tela.hoje} {...opcoesBaixa(tela.paraBaixar.tipo, itemBaixa)}
                    onOpenChange={(aberta) => { if (!aberta) tela.pedirBaixa(null); }} onConfirmar={tela.baixar} />
            )}
            {tela.paraExcluir && (
                <DeleteEntrySheet lancamento={itemParaLancamento(contaParaItem(tela.paraExcluir), tela.paraExcluir.tipo)}
                    onOpenChange={(aberta) => { if (!aberta) tela.pedirExclusao(null); }} onExcluir={tela.excluir} />
            )}
        </main>
    );
}
