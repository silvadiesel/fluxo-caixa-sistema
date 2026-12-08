"use client";

import { useEffect, useId, useRef } from "react";
import { XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogDescription, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import type { ParteDespesa } from "@/lib/types/dre.types";
import { cn } from "@/lib/utils";
import { manterAbertoAoClicarNoAviso } from "@/lib/utils/avisos";
import type { FormNovaCategoria, Natureza } from "../useTelaConfiguracao";
import { SeletorParte } from "./SeletorParte";

type NovaCategoriaModalProps = {
    form: FormNovaCategoria | null;
    onMudar(mudanca: Partial<Pick<FormNovaCategoria, "natureza" | "nome" | "parte">>): void;
    onFechar(): void;
    onAdicionar(): void;
};

const rotuloCls = "mb-1.5 flex items-center gap-2 text-[11.5px] font-extrabold tracking-[0.07em] text-[#55607a] uppercase";
const TIPOS: [Natureza, string][] = [["despesa", "Despesa"], ["receita", "Receita"]];

export function NovaCategoriaModal({ form, onMudar, onFechar, onAdicionar }: NovaCategoriaModalProps) {
    const id = useId();
    // O fieldset travado tira o foco do campo; se o envio falha e o modal fica, o foco volta ao nome.
    const nomeRef = useRef<HTMLInputElement>(null);
    const enviando = form?.enviando ?? false;
    const enviou = useRef(false);
    useEffect(() => {
        if (enviando) enviou.current = true;
        else if (enviou.current) {
            enviou.current = false;
            nomeRef.current?.focus();
        }
    }, [enviando]);
    if (!form) return null;
    const despesa = form.natureza === "despesa";

    return (
        <Dialog open onOpenChange={(aberto) => { if (!aberto) onFechar(); }}>
            <DialogPortal>
                <DialogOverlay className="bg-primary/30 backdrop-blur-[3px]" />
                <DialogPrimitive.Content onInteractOutside={manterAbertoAoClicarNoAviso} className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-40px)] w-120 max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-[28px] bg-card px-7 pt-6.5 pb-5.5 text-foreground shadow-[0_30px_70px_rgba(43,54,72,0.35)] outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
                    <div className="flex items-center gap-2.5">
                        <DialogTitle className="font-titulo text-2xl leading-tight font-extrabold tracking-[-0.02em]">Nova categoria</DialogTitle>
                        <DialogClose aria-label="Fechar" disabled={form.enviando}
                            className="ml-auto grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-background text-[#55607a] outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">
                            <XIcon className="size-3.75" />
                        </DialogClose>
                    </div>
                    <DialogDescription className="mt-0.5 mb-4 text-[13px] font-medium text-muted-foreground">
                        Preencha as informações para adicionar uma nova categoria.
                    </DialogDescription>

                    <form noValidate className="flex min-h-0 flex-1 flex-col" onSubmit={(e) => { e.preventDefault(); onAdicionar(); }}>
                        <div className="-m-1 min-h-0 flex-1 overflow-y-auto p-1">
                            {/* Enquanto salva, nada muda: o que fosse digitado agora se perderia ao fechar. */}
                            <fieldset disabled={form.enviando} className="min-w-0">
                                <div className="mb-4.5">
                                    <span id={`${id}-tipo`} className={rotuloCls}>Tipo</span>
                                    <div role="group" aria-labelledby={`${id}-tipo`} className="flex gap-1 rounded-[14px] bg-background p-1">
                                        {TIPOS.map(([valor, nome]) => (
                                            <button key={valor} type="button" aria-pressed={form.natureza === valor} onClick={() => onMudar({ natureza: valor })}
                                                className="flex-1 cursor-pointer rounded-[11px] py-2.25 text-[13px] font-extrabold text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-[0_2px_6px_rgba(43,54,72,0.12)]">
                                                {nome}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="mb-4.5">
                                    <label htmlFor={`${id}-nome`} className={rotuloCls}>Nome *</label>
                                    <input ref={nomeRef} id={`${id}-nome`} autoFocus autoComplete="off" placeholder="Ex: Pix, Fornecedores..." value={form.nome}
                                        onChange={(e) => onMudar({ nome: e.target.value })}
                                        aria-invalid={!!form.erroNome || undefined} aria-describedby={form.erroNome ? `${id}-erro` : undefined}
                                        className={cn("w-full min-w-0 rounded-[14px] bg-background px-3.5 py-3 text-[14.5px] leading-[1.2] font-semibold outline-none placeholder:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-lima-forte",
                                            form.erroNome && "ring-2 ring-[#e2543a]")} />
                                    {form.erroNome && <p id={`${id}-erro`} className="mt-1 text-[12px] font-semibold text-[#c2412d]">{form.erroNome}</p>}
                                </div>

                                {despesa ? (
                                    <div>
                                        <span id={`${id}-parte`} className={rotuloCls}>Onde aparece no relatório</span>
                                        <SeletorParte variante="cartoes" rotuloId={`${id}-parte`} valor={form.parte}
                                            onChange={(parte: ParteDespesa) => onMudar({ parte })} />
                                        <p className="mt-2 text-[12px] font-semibold text-muted-foreground">
                                            Define em que parte do DRE os lançamentos desta categoria entram. Dá para mudar depois.
                                        </p>
                                    </div>
                                ) : (
                                    <p className="text-[12px] font-semibold text-muted-foreground">Categorias de receita entram sempre em Receita bruta.</p>
                                )}
                            </fieldset>
                        </div>

                        <div className="mt-5 flex items-center gap-2">
                            <DialogClose asChild>
                                <Button type="button" variant="ghost" disabled={form.enviando}
                                    className="mr-auto h-auto rounded-full px-4.25 py-2.75 text-[13.5px] font-extrabold text-muted-foreground">
                                    Cancelar
                                </Button>
                            </DialogClose>
                            <Button type="submit" disabled={form.enviando}
                                className="h-auto cursor-pointer rounded-full px-4.25 py-2.75 text-[13.5px] font-extrabold">
                                Adicionar categoria
                            </Button>
                        </div>
                    </form>
                </DialogPrimitive.Content>
            </DialogPortal>
        </Dialog>
    );
}
