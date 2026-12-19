"use client";

import type { ReactNode } from "react";
import { Check, Pencil, XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Dialog, DialogClose, DialogDescription, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { manterAbertoAoClicarNoAviso } from "@/lib/utils/avisos";
import { formatarValor } from "@/lib/utils/lancamento";
import { dataPorExtenso, STATUS_CONTA, type ContaNaTela } from "../calendarioUtils";

type VisualizacaoContaProps = {
    conta: ContaNaTela;
    onFechar(): void;
    onEditar(conta: ContaNaTela): void;
    onBaixar(conta: ContaNaTela): void;
};

type CaixaCalendarioProps = {
    selo: string;
    /** Fundo do selo e da faixa de valor: lima na receita, coral na despesa. */
    cor: string;
    titulo: string;
    descricao: string;
    onFechar(): void;
    /** A parte que rola quando o conteúdo não cabe. */
    children: ReactNode;
    acoes?: ReactNode;
};

const botao = "inline-flex h-auto cursor-pointer items-center gap-1.75 rounded-full px-4.25 py-2.75 text-[13.5px] font-extrabold outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** A moldura das caixas do calendário: a da conta e a da lista de um dia cheio. */
export function CaixaCalendario({ selo, cor, titulo, descricao, onFechar, children, acoes }: CaixaCalendarioProps) {
    return (
        <Dialog open onOpenChange={(aberto) => { if (!aberto) onFechar(); }}>
            <DialogPortal>
                <DialogOverlay className="bg-primary/30 backdrop-blur-[3px]" />
                <DialogPrimitive.Content onInteractOutside={manterAbertoAoClicarNoAviso} className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(var(--altura-tela)-2rem)] w-115 max-w-[calc(100%-2rem)] -translate-x-1/2 flex-col -translate-y-1/2 rounded-[28px] bg-card px-7 pt-6.5 pb-5.5 text-foreground shadow-[0_30px_70px_rgba(43,54,72,0.35)] outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
                    <span className={cn("mb-2 self-start rounded-full px-2.5 py-1 text-[11px] font-extrabold tracking-[0.07em] uppercase", cor)}>
                        {selo}
                    </span>
                    <div className="flex shrink-0 items-start gap-2.5">
                        <DialogTitle className="min-w-0 font-titulo text-2xl leading-tight font-extrabold tracking-[-0.02em] wrap-break-word">
                            {titulo}
                        </DialogTitle>
                        <DialogClose aria-label="Fechar"
                            className="ml-auto grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-background text-[#55607a] outline-none focus-visible:ring-2 focus-visible:ring-ring">
                            <XIcon className="size-3.75" />
                        </DialogClose>
                    </div>
                    <DialogDescription className="sr-only">{descricao}</DialogDescription>
                    {/* Com conteúdo longo, só o meio rola: o título, o fechar e as ações ficam sempre à vista. */}
                    <div className="-mx-1 min-h-0 overflow-y-auto px-1">{children}</div>
                    <div className="mt-3.5 flex shrink-0 items-center gap-2">
                        <DialogClose className={cn(botao, "mr-auto px-0 text-muted-foreground")}>Fechar</DialogClose>
                        {acoes}
                    </div>
                </DialogPrimitive.Content>
            </DialogPortal>
        </Dialog>
    );
}

/** A caixa só de leitura que abre ao clicar numa conta, em qualquer visão. */
export function VisualizacaoConta({ conta, onFechar, onEditar, onBaixar }: VisualizacaoContaProps) {
    const receita = conta.tipo === "receita";
    const cor = receita ? "bg-lima" : "bg-coral";
    const [status, corStatus] = STATUS_CONTA[conta.situacao];
    const campos: [string, ReactNode][] = [
        ["Data", conta.pago ? dataPorExtenso(conta.data) : `${dataPorExtenso(conta.data)} · ${conta.prazo.toLowerCase()}`],
        ["Categoria", conta.categoria],
        ["Status", <span key="status" className={cn("rounded-full px-2.5 py-1 text-[11.5px] font-extrabold whitespace-nowrap", corStatus)}>{status}</span>],
        ["Observações", conta.observacoes || "—"],
    ];

    return (
        <CaixaCalendario selo={receita ? "Receita" : "Despesa"} cor={cor} titulo={conta.descricao}
            descricao={`Detalhes da ${receita ? "receita" : "despesa"}`} onFechar={onFechar}
            // Paga ou recebida: só leitura.
            acoes={conta.pago ? undefined : <>
                <button type="button" onClick={() => onEditar(conta)} className={cn(botao, "bg-background")}>
                    <Pencil aria-hidden className="size-4.5" /> Editar
                </button>
                <button type="button" onClick={() => onBaixar(conta)} className={cn(botao, "bg-lima-forte text-[#1f3a05]")}>
                    <Check aria-hidden className="size-4.5" /> {receita ? "Recebi" : "Paguei"}
                </button>
            </>}>
            <p className={cn("mt-3.5 mb-1.5 rounded-[20px] px-4.5 py-3.5 font-titulo text-4xl font-extrabold tracking-[-0.04em] whitespace-nowrap tabular-nums", cor)}>
                <small className="text-lg tracking-[-0.02em]">{receita ? "+" : "−"} R$</small> {formatarValor(conta.valor)}
            </p>
            {campos.map(([rotulo, valor]) => (
                <div key={rotulo} className="flex justify-between gap-4 border-t-2 border-dashed border-divisoria px-0.5 py-2.75 text-sm font-bold">
                    <span className="font-semibold text-muted-foreground">{rotulo}</span>
                    <span className="min-w-0 text-right wrap-break-word">{valor}</span>
                </div>
            ))}
        </CaixaCalendario>
    );
}
