"use client";

import type { ReactNode } from "react";
import { ChevronRight, Info, Pencil, PiggyBank, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { CampoData } from "@/components/lancamento/CampoData";
import { Folha } from "@/components/lancamento/Folha";
import type { Investimento } from "@/lib/types/investimento.types";
import { cn } from "@/lib/utils";
import { manterAbertoAoClicarNoAviso } from "@/lib/utils/avisos";
import { formatDateBR } from "@/lib/utils/dateUtils";
import { ordenarValores, valorAtual, variacao } from "@/lib/utils/investimentos";
import { mesCurto, moeda, plural } from "@/lib/utils/resumoUtils";
import type { Atualizacao } from "../useGuardado";
import { chipCls, chipCor, seta, type Destaque } from "./FaixaGuardado";
import { tipoInvestimento } from "./tiposInvestimento";

const botaoCls =
    "inline-flex shrink-0 cursor-pointer items-center gap-1.75 rounded-full px-3 py-1.75 text-[12.5px] font-extrabold whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-60 [&_svg]:size-4";
const escuroCls = cn(botaoCls, "bg-primary text-primary-foreground");
const claroCls = cn(botaoCls, "bg-background text-foreground");
const rotuloCls = "text-[11.5px] font-extrabold tracking-[.07em] text-[#55607a] uppercase";
const campoCls =
    "h-10.5 w-full rounded-xl border-0 bg-card px-3 text-[14px] font-bold outline-none ring-1 ring-border focus-visible:ring-2 focus-visible:ring-ring";

type Painel = {
    hoje: string;
    expandidoId: number | null;
    alternar(id: number): void;
    atualizacao: Atualizacao | null;
    abrirAtualizacao(id: number): void;
    mudarAtualizacao(m: Partial<Pick<Atualizacao, "valor" | "data">>): void;
    cancelarAtualizacao(): void;
    salvarAtualizacao(): void;
};

type ConteudoProps = {
    investimentos: Investimento[];
    resumo: { total: number; destaque: Destaque; evolucao: { mes: string; total: number }[] };
    painel: Painel;
    onEditar(id: number): void;
    onExcluir(id: number): void;
};

/** "25,6 mil" acima de 10 mil, para caber na coluna do gráfico. */
function valorCurto(valor: number): string {
    if (valor >= 10_000) return `${(valor / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil`;
    return Math.round(valor).toLocaleString("pt-BR");
}

function Total({ total }: { total: number }) {
    const [reais, cents] = moeda(total).split(",");
    return <>{reais}<small className="text-[0.55em]">,{cents}</small></>;
}

/** O que o painel mostra, no computador (ao lado) e no celular (na folha). */
export function ConteudoPainelGuardado({ investimentos, resumo, painel, onEditar, onExcluir }: ConteudoProps) {
    if (investimentos.length === 0) {
        return (
            <p className="py-6 text-[13.5px] font-semibold text-muted-foreground">
                Nenhum investimento anotado ainda. Use “Novo investimento” para anotar o primeiro: cofrinho, poupança, aplicação.
            </p>
        );
    }
    const unico = investimentos.length === 1 ? investimentos[0] : null;
    const maior = Math.max(0, ...resumo.evolucao.map((p) => p.total));

    return (
        <div className="divide-y-2 divide-dashed divide-divisoria">
            <div className="pb-4.5">
                <div className="rounded-[22px] bg-guardado px-5 py-4.5">
                    <p className={cn(rotuloCls, "truncate")} title={unico?.nome}>{unico ? unico.nome : "Total guardado"}</p>
                    <p className="my-2.5 font-titulo text-[46px] leading-none font-extrabold tracking-[-0.03em] whitespace-nowrap tabular-nums">
                        <Total total={resumo.total} />
                    </p>
                    <p className="flex flex-wrap items-center gap-2.5">
                        {resumo.destaque && (
                            <span className={cn(chipCls, chipCor(resumo.destaque.valor))}>
                                {seta(resumo.destaque.valor, true)} desde {resumo.destaque.desde}
                            </span>
                        )}
                        <span className="text-[12.5px] font-semibold text-[#55607a]">
                            {unico ? "1 investimento" : `em ${plural(investimentos.length, "investimento", "investimentos")}`} · fora das contas do caixa
                        </span>
                    </p>
                </div>
            </div>

            <section aria-labelledby="como-cresceu" className="py-4.5">
                <div className="flex items-baseline">
                    <h3 id="como-cresceu" className="font-titulo text-[15px] font-extrabold">Como cresceu</h3>
                    <span className="ml-auto text-[12px] font-semibold text-muted-foreground">
                        {resumo.evolucao.length < 6 ? "desde que você começou a anotar" : "últimos 6 meses"}
                    </span>
                </div>
                <ol className="mt-3 flex h-27.5 items-end gap-2.5">
                    {resumo.evolucao.map((p, i) => {
                        const ultimo = i === resumo.evolucao.length - 1;
                        const mes = mesCurto(`${p.mes}-01`);
                        return (
                            <li key={p.mes} className="flex h-full flex-1 flex-col items-center justify-end gap-1.25">
                                <b className="font-titulo text-[11.5px] font-extrabold whitespace-nowrap tabular-nums">{valorCurto(p.total)}</b>
                                <i aria-hidden className={cn("block w-full rounded-t-lg rounded-b-[3px]", ultimo ? "bg-guardado-forte" : "bg-guardado")}
                                    style={{ height: `${maior > 0 ? Math.max(4, (p.total / maior) * 72) : 4}%` }} />
                                <span className="text-[11.5px] font-bold text-muted-foreground">{mes[0].toUpperCase() + mes.slice(1)}</span>
                            </li>
                        );
                    })}
                </ol>
            </section>

            <section className="py-4.5">
                <h3 id="lista-investimentos" className={cn(rotuloCls, "mb-1.5")}>Investimentos</h3>
                <ul aria-labelledby="lista-investimentos">
                    {investimentos.map((inv) => (
                        <LinhaInvestimento key={inv.id} inv={inv} painel={painel} onEditar={onEditar} onExcluir={onExcluir} />
                    ))}
                </ul>
                <p className="mt-2 flex items-start gap-2 text-[12px] font-semibold text-muted-foreground">
                    <Info aria-hidden className="mt-px size-3.75 shrink-0" />
                    A diferença entre um valor e outro junta o que você depositou e o que rendeu.
                </p>
            </section>
        </div>
    );
}

type LinhaProps = { inv: Investimento; painel: Painel; onEditar(id: number): void; onExcluir(id: number): void };

function LinhaInvestimento({ inv, painel, onEditar, onExcluir }: LinhaProps) {
    const { nome: nomeTipo, Icone } = tipoInvestimento(inv.tipo);
    const atual = valorAtual(inv);
    const dif = variacao(inv);
    const aberto = painel.expandidoId === inv.id;
    const atualizacao = painel.atualizacao?.id === inv.id ? painel.atualizacao : null;
    const valores = ordenarValores(inv.valores);

    return (
        <li>
            <button type="button" aria-expanded={aberto} onClick={() => painel.alternar(inv.id)}
                className={cn("-mx-2.5 flex w-[calc(100%+20px)] cursor-pointer items-center gap-3 rounded-2xl px-2.5 py-3 text-left outline-none hover:bg-background focus-visible:ring-2 focus-visible:ring-ring", aberto && "bg-background")}>
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-guardado"><Icone className="size-4.5" /></span>
                <span className="min-w-0 flex-1">
                    <b title={inv.nome} className="block truncate text-[14px] font-extrabold">{inv.nome}</b>
                    <small className="block text-[12px] font-semibold text-muted-foreground">
                        {nomeTipo}{atual && ` · atualizado ${formatDateBR(atual.data).slice(0, 5)}`}
                    </small>
                </span>
                <span className="text-right">
                    <b className="block font-titulo text-[17px] font-extrabold whitespace-nowrap tabular-nums">{moeda(atual?.valor ?? 0)}</b>
                    {dif && <span className={cn(chipCls, chipCor(dif.valor))}>{seta(dif.valor)}</span>}
                </span>
                <ChevronRight aria-hidden className={cn("size-4.5 shrink-0 text-muted-foreground transition-transform", aberto && "rotate-90")} />
            </button>

            {aberto && (
                <div className="mt-1 mb-2 ml-12">
                    <div className="my-1.5 mb-2.5 flex gap-2">
                        <button type="button" className={escuroCls} onClick={() => painel.abrirAtualizacao(inv.id)}><RefreshCw aria-hidden />Atualizar valor</button>
                        <button type="button" className={claroCls} onClick={() => onEditar(inv.id)}><Pencil aria-hidden />Editar</button>
                        <button type="button" aria-label="Excluir investimento" title="Excluir investimento" onClick={() => onExcluir(inv.id)}
                            className={cn(claroCls, "ml-auto text-[#c2412d]")}><Trash2 aria-hidden /></button>
                    </div>

                    {atualizacao && (
                        <form noValidate className="mb-2.5 rounded-[18px] bg-guardado p-3.5"
                            onSubmit={(e) => { e.preventDefault(); painel.salvarAtualizacao(); }}>
                            <div className="grid grid-cols-[1fr_150px] gap-2.5">
                                <label className="min-w-0 text-[12px] font-bold text-[#55607a]">
                                    Valor de hoje no banco
                                    <input inputMode="decimal" autoFocus value={atualizacao.valor} aria-invalid={Boolean(atualizacao.erro)}
                                        onChange={(e) => painel.mudarAtualizacao({ valor: e.target.value })}
                                        className={cn(campoCls, "mt-1 font-titulo text-[17px] tabular-nums")} />
                                </label>
                                <div className="min-w-0 text-[12px] font-bold text-[#55607a]">
                                    <span aria-hidden>Data</span>
                                    <CampoData rotulo="Data" value={atualizacao.data} ate={painel.hoje} onChange={(data) => painel.mudarAtualizacao({ data })}
                                        className="mt-1 h-10.5 rounded-xl bg-card py-0 text-[14px] ring-1 ring-border" />
                                </div>
                            </div>
                            {atualizacao.erro && <p role="alert" className="mt-1.5 text-[12.5px] font-bold text-[#c2412d]">{atualizacao.erro}</p>}
                            <div className="mt-2.5 flex justify-end gap-2">
                                <button type="button" className={cn(botaoCls, "bg-white/70")} onClick={painel.cancelarAtualizacao}>Cancelar</button>
                                <button type="submit" className={escuroCls} disabled={atualizacao.enviando}>Salvar</button>
                            </div>
                        </form>
                    )}

                    <ul aria-label={`Histórico de ${inv.nome}`}>
                        {valores.map((v, i) => (
                            <li key={v.id} className="grid grid-cols-[110px_1fr_auto] items-center gap-2.5 border-t-2 border-dashed border-divisoria py-1.75 text-[13px] font-semibold first:border-t-0">
                                <span className="text-muted-foreground">{formatDateBR(v.data)}</span>
                                <span>{i === valores.length - 1 ? "primeiro valor" : "atualização"}</span>
                                <b className="text-right font-titulo text-[14px] font-extrabold whitespace-nowrap tabular-nums">{moeda(v.valor)}</b>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </li>
    );
}

type CascaProps = { open: boolean; onOpenChange(v: boolean): void; onNovo(): void; children: ReactNode };

function BotaoNovo({ onNovo }: { onNovo(): void }) {
    return <button type="button" className={cn(escuroCls, "ml-auto")} onClick={onNovo}><Plus aria-hidden />Novo investimento</button>;
}

/** Computador: painel que entra pela direita, por cima da Tela inicial. */
export function PainelGuardado({ open, onOpenChange, onNovo, children }: CascaProps) {
    return (
        <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-primary/40 backdrop-blur-[3px] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
                <DialogPrimitive.Content aria-describedby={undefined} onInteractOutside={manterAbertoAoClicarNoAviso}
                    className="fixed inset-y-0 right-0 z-50 flex w-150 max-w-full flex-col rounded-l-[28px] bg-card text-foreground shadow-[-20px_0_60px_rgba(43,54,72,.25)] outline-none data-[state=closed]:animate-out data-[state=closed]:slide-out-to-right data-[state=open]:animate-in data-[state=open]:slide-in-from-right">
                    <div className="flex items-center gap-2.5 px-6.5 pt-5.5 pb-3.5">
                        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-guardado"><PiggyBank className="size-4.5" /></span>
                        <DialogPrimitive.Title className="font-titulo text-[22px] font-extrabold tracking-[-0.02em]">Guardado</DialogPrimitive.Title>
                        <BotaoNovo onNovo={onNovo} />
                        <DialogPrimitive.Close aria-label="Fechar"
                            className="ml-2 grid size-9 shrink-0 cursor-pointer place-items-center rounded-full bg-background text-[#55607a] outline-none focus-visible:ring-2 focus-visible:ring-ring">
                            <X aria-hidden className="size-4.5" />
                        </DialogPrimitive.Close>
                    </div>
                    <div className="min-h-0 flex-1 overflow-auto px-6.5 pb-6.5">{children}</div>
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}

/** Celular: o mesmo conteúdo numa folha que sobe de baixo. */
export function FolhaGuardado({ open, onOpenChange, onNovo, children }: CascaProps) {
    return (
        <Folha open={open} onOpenChange={onOpenChange} titulo="Guardado" acao={<BotaoNovo onNovo={onNovo} />}>
            {/* Respiro lateral: as linhas da lista avançam 10px para os lados no hover. */}
            <div className="-mx-2.5 min-h-0 flex-1 overflow-auto px-2.5">{children}</div>
        </Folha>
    );
}
