"use client";

import { useId, type ReactNode } from "react";
import { Check, Pencil, Trash2, XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { CampoData } from "@/components/lancamento/CampoData";
import { Folha, botaoFolhaCls } from "@/components/lancamento/Folha";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogDescription, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import type { TipoInvestimento, ValorAnotado } from "@/lib/types/investimento.types";
import { cn } from "@/lib/utils";
import { manterAbertoAoClicarNoAviso } from "@/lib/utils/avisos";
import { formatDateBR } from "@/lib/utils/dateUtils";
import { moeda } from "@/lib/utils/resumoUtils";
import type { FormInvestimento } from "../useFormInvestimento";
import { TIPOS } from "./tiposInvestimento";

type Props = {
    form: FormInvestimento | null;
    /** Na edição: os valores anotados, do mais recente ao primeiro. */
    valores: ValorAnotado[];
    /** Computador: modal no centro. Celular: folha que sobe de baixo. */
    larga: boolean;
    /** Último dia que a data aceita. */
    hoje: string;
    onMudar(m: Partial<Pick<FormInvestimento, "nome" | "tipo" | "valor" | "data">>): void;
    onFechar(): void;
    onSalvar(): void;
    onCorrigir(valorId: number): void;
    onMudarCorrecao(valor: string): void;
    onSalvarCorrecao(): void;
    onCancelarCorrecao(): void;
    onExcluirValor(valorId: number): void;
    onExcluir(id: number): void;
};

const rotuloCls = "mb-1.5 flex items-center gap-2 text-[11.5px] font-extrabold tracking-[0.07em] text-[#55607a] uppercase";
const campoCls =
    "w-full min-w-0 rounded-[14px] bg-background px-3.5 py-3 text-[14.5px] leading-[1.2] font-semibold outline-none placeholder:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-guardado-forte";
const erroCls = "mt-1 text-[12px] font-semibold text-[#c2412d]";
const iconeCls =
    "grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-background text-[#55607a] outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3.75";

export function InvestimentoModal(props: Props) {
    const { form, larga, onFechar } = props;
    if (!form) return null;
    const novo = form.modo === "novo";
    const titulo = novo ? "Novo investimento" : "Editar investimento";
    const subtitulo = novo ? "Anote onde o dinheiro está e quanto tem nele hoje." : "Mude o nome, o tipo ou corrija um valor anotado.";

    if (!larga) {
        const botao = cn(botaoFolhaCls, "disabled:cursor-default disabled:opacity-50");
        return (
            <Folha open onOpenChange={(v) => { if (!v) onFechar(); }} titulo={titulo}>
                <Corpo {...props} form={form}
                    rodape={
                        <div className="mt-3.5 flex gap-2.5">
                            {!novo && form.id !== undefined && (
                                <button type="button" aria-label="Excluir investimento" disabled={form.enviando} onClick={() => props.onExcluir(form.id!)}
                                    className={cn(botao, "grid flex-none place-items-center px-4.5 text-[#c2412d]")}>
                                    <Trash2 aria-hidden className="size-4.5" />
                                </button>
                            )}
                            <button type="button" className={botao} disabled={form.enviando} onClick={onFechar}>Cancelar</button>
                            <button type="submit" className={cn(botao, "bg-primary text-primary-foreground")} disabled={form.enviando}>
                                {novo ? "Adicionar" : "Salvar"}
                            </button>
                        </div>
                    } />
            </Folha>
        );
    }

    return (
        <Dialog open onOpenChange={(aberto) => { if (!aberto) onFechar(); }}>
            <DialogPortal>
                <DialogOverlay className="bg-primary/30 backdrop-blur-[3px]" />
                <DialogPrimitive.Content onInteractOutside={manterAbertoAoClicarNoAviso} className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-40px)] w-120 max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-[28px] bg-card px-7 pt-6.5 pb-5.5 text-foreground shadow-[0_30px_70px_rgba(43,54,72,0.35)] outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
                    <div className="flex items-center gap-2.5">
                        <DialogTitle className="font-titulo text-2xl leading-tight font-extrabold tracking-[-0.02em]">{titulo}</DialogTitle>
                        <DialogClose aria-label="Fechar" disabled={form.enviando} className={cn(iconeCls, "ml-auto disabled:cursor-not-allowed disabled:opacity-50")}>
                            <XIcon />
                        </DialogClose>
                    </div>
                    <DialogDescription className="mt-0.5 mb-4 text-[13px] font-medium text-muted-foreground">{subtitulo}</DialogDescription>
                    <Corpo {...props} form={form}
                        rodape={
                            <div className="mt-5 flex items-center gap-2">
                                <DialogClose asChild>
                                    <Button type="button" variant="ghost" disabled={form.enviando}
                                        className="mr-auto h-auto rounded-full px-4.25 py-2.75 text-[13.5px] font-extrabold text-muted-foreground">
                                        Cancelar
                                    </Button>
                                </DialogClose>
                                <Button type="submit" disabled={form.enviando} className="h-auto cursor-pointer rounded-full px-4.25 py-2.75 text-[13.5px] font-extrabold">
                                    {novo ? "Adicionar investimento" : "Salvar"}
                                </Button>
                            </div>
                        } />
                </DialogPrimitive.Content>
            </DialogPortal>
        </Dialog>
    );
}

function Corpo({ form, valores, hoje, onMudar, onSalvar, rodape, ...correcao }: Props & { form: FormInvestimento; rodape: ReactNode }) {
    const id = useId();
    const novo = form.modo === "novo";

    return (
        <form noValidate className="flex min-h-0 flex-1 flex-col" onSubmit={(e) => { e.preventDefault(); onSalvar(); }}>
            <div className="-m-1 min-h-0 flex-1 overflow-y-auto p-1">
                <fieldset disabled={form.enviando} className="min-w-0">
                    <div className="mb-4.5">
                        <label htmlFor={`${id}-nome`} className={rotuloCls}>Nome *</label>
                        <input id={`${id}-nome`} autoFocus={novo} autoComplete="off" maxLength={100} placeholder="Ex: Cofrinho Nubank, CDB Inter..."
                            value={form.nome} onChange={(e) => onMudar({ nome: e.target.value })}
                            aria-invalid={!!form.erroNome || undefined} aria-describedby={form.erroNome ? `${id}-erro-nome` : undefined}
                            className={cn(campoCls, form.erroNome && "ring-2 ring-[#e2543a]")} />
                        {form.erroNome && <p id={`${id}-erro-nome`} className={erroCls}>{form.erroNome}</p>}
                    </div>

                    <div className="mb-4.5">
                        <span id={`${id}-tipo`} className={rotuloCls}>Tipo</span>
                        <div role="group" aria-labelledby={`${id}-tipo`} className="grid grid-cols-3 gap-2">
                            {TIPOS.map(({ tipo, nome, Icone }) => (
                                <button key={tipo} type="button" aria-pressed={form.tipo === tipo} onClick={() => onMudar({ tipo: tipo as TipoInvestimento })}
                                    className="flex min-w-0 cursor-pointer flex-col items-center gap-1.5 rounded-[14px] bg-background px-1.5 py-2.75 text-[12.5px] font-extrabold text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-guardado aria-pressed:text-foreground aria-pressed:ring-2 aria-pressed:ring-guardado-forte">
                                    <Icone aria-hidden className="size-4.5" />
                                    <span className="max-w-full truncate">{nome}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {novo ? (
                        <>
                            <div className="grid grid-cols-[1fr_150px] gap-3 max-[420px]:grid-cols-1">
                                <div className="min-w-0">
                                    <label htmlFor={`${id}-valor`} className={rotuloCls}>Quanto tem hoje *</label>
                                    <div className={cn("flex items-center gap-1.5 rounded-[14px] bg-guardado px-3.5 py-2.25 focus-within:ring-2 focus-within:ring-guardado-forte",
                                        form.erroValor && "ring-2 ring-[#e2543a]")}>
                                        <span aria-hidden className="font-titulo text-[15px] font-extrabold text-[#55607a]">R$</span>
                                        <input id={`${id}-valor`} inputMode="decimal" autoComplete="off" placeholder="0,00" value={form.valor}
                                            onChange={(e) => onMudar({ valor: e.target.value })}
                                            aria-invalid={!!form.erroValor || undefined} aria-describedby={form.erroValor ? `${id}-erro-valor` : undefined}
                                            className="w-full min-w-0 bg-transparent font-titulo text-[22px] font-extrabold tabular-nums outline-none placeholder:text-[#55607a]/60" />
                                    </div>
                                    {form.erroValor && <p id={`${id}-erro-valor`} className={erroCls}>{form.erroValor}</p>}
                                </div>
                                <div className="min-w-0">
                                    <label htmlFor={`${id}-data`} className={rotuloCls}>Data</label>
                                    <CampoData id={`${id}-data`} rotulo="Data" value={form.data} ate={hoje} onChange={(data) => onMudar({ data })} className="py-3.5" />
                                </div>
                            </div>
                            <p className="mt-3 text-[12px] font-semibold text-muted-foreground">
                                Esse valor fica separado: não entra em receitas, despesas nem no saldo.
                            </p>
                        </>
                    ) : (
                        <ValoresAnotados form={form} valores={valores} {...correcao} />
                    )}
                </fieldset>
            </div>
            {rodape}
        </form>
    );
}

type ValoresProps = Pick<Props, "onCorrigir" | "onMudarCorrecao" | "onSalvarCorrecao" | "onCancelarCorrecao" | "onExcluirValor"> & {
    form: FormInvestimento;
    valores: ValorAnotado[];
};

function ValoresAnotados({ form, valores, onCorrigir, onMudarCorrecao, onSalvarCorrecao, onCancelarCorrecao, onExcluirValor }: ValoresProps) {
    const { correcao } = form;
    return (
        <div>
            <span aria-hidden className={rotuloCls}>
                Valores anotados<span className="ml-auto font-bold tracking-normal normal-case">{valores.length}</span>
            </span>
            <ul aria-label="Valores anotados" className="rounded-[14px] bg-background px-3.5 py-1">
                {valores.map((v, i) => {
                    const data = formatDateBR(v.data);
                    const corrigindo = correcao?.valorId === v.id;
                    return (
                        <li key={v.id} className="grid min-h-12 grid-cols-[88px_1fr_auto_auto] items-center gap-2 border-t-2 border-dashed border-divisoria py-1.5 text-[13px] font-semibold first:border-t-0">
                            <span className="text-muted-foreground">{data}</span>
                            <span className="truncate text-[12px] text-muted-foreground">{i === valores.length - 1 ? "primeiro valor" : ""}</span>
                            {corrigindo ? (
                                <>
                                    <span>
                                        <input aria-label={`Valor de ${data}`} inputMode="decimal" autoFocus value={correcao.valor} disabled={correcao.enviando}
                                            aria-invalid={!!correcao.erro || undefined}
                                            onChange={(e) => onMudarCorrecao(e.target.value)}
                                            onKeyDown={(e) => {
                                                // Enter aqui corrige o valor; sem isso, enviaria o formulário inteiro.
                                                if (e.key === "Enter") { e.preventDefault(); onSalvarCorrecao(); }
                                                if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); onCancelarCorrecao(); }
                                            }}
                                            className={cn("w-32 rounded-[10px] bg-card px-2.5 py-1.75 text-right font-titulo text-[14px] font-extrabold tabular-nums outline-none ring-1 ring-border focus-visible:ring-2 focus-visible:ring-guardado-forte",
                                                correcao.erro && "ring-2 ring-[#e2543a]")} />
                                        {correcao.erro && <span className={cn(erroCls, "block text-right")}>{correcao.erro}</span>}
                                    </span>
                                    <button type="button" aria-label="Salvar correção" title="Salvar correção" disabled={correcao.enviando}
                                        onClick={onSalvarCorrecao} className={cn(iconeCls, "bg-card")}><Check aria-hidden /></button>
                                </>
                            ) : (
                                <>
                                    <b className="text-right font-titulo text-[14px] font-extrabold whitespace-nowrap tabular-nums">{moeda(v.valor)}</b>
                                    <span className="flex gap-1">
                                        <button type="button" aria-label={`Corrigir o valor de ${data}`} title="Corrigir"
                                            onClick={() => onCorrigir(v.id)} className={cn(iconeCls, "bg-card")}><Pencil aria-hidden /></button>
                                        {/* O único valor não sai sozinho: para tirar tudo, exclui-se o investimento. */}
                                        {valores.length > 1 && (
                                            <button type="button" aria-label={`Excluir o valor de ${data}`} title="Excluir"
                                                onClick={() => onExcluirValor(v.id)} className={cn(iconeCls, "bg-card text-[#c2412d]")}><Trash2 aria-hidden /></button>
                                        )}
                                    </span>
                                </>
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
