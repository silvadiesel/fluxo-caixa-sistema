"use client";

import { XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogDescription, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { manterAbertoAoClicarNoAviso } from "@/lib/utils/avisos";
import { mesesAnteriores } from "@/lib/utils/resumoUtils";
import { useCalendarioPeriodo } from "../useCalendarioPeriodo";
import { CamposDoPeriodo, GradeDoPeriodo, textoDoPeriodo } from "./CalendarioPeriodo";

type CalendarioPeriodoModalProps = {
    aberto: boolean;
    hoje: string;
    onOpenChange(aberto: boolean): void;
    onGerar(dataInicial: string, dataFinal: string): void;
};

export function CalendarioPeriodoModal({ aberto, hoje, onOpenChange, onGerar }: CalendarioPeriodoModalProps) {
    // Sem DialogTrigger, o Radix não sabe para onde devolver o foco ao fechar: guarda quem abriu (o "Personalizado").
    const quemAbriu = useRef<HTMLElement | null>(null);
    return (
        <Dialog open={aberto} onOpenChange={onOpenChange}>
            <DialogPortal>
                <DialogOverlay className="bg-primary/30 backdrop-blur-[3px]" />
                <DialogPrimitive.Content onInteractOutside={manterAbertoAoClicarNoAviso}
                    onOpenAutoFocus={() => { quemAbriu.current = document.activeElement as HTMLElement | null; }}
                    onCloseAutoFocus={(evento) => { evento.preventDefault(); quemAbriu.current?.focus(); }}
                    className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100%-2rem)] w-170 max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-auto rounded-[28px] bg-card px-6.5 pt-6 pb-5 text-foreground shadow-[0_30px_70px_rgba(43,54,72,0.35)] outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
                    {/* O conteúdo desmonta ao fechar, então cada abertura começa sem datas marcadas. */}
                    <ConteudoDoModal hoje={hoje} onGerar={onGerar} />
                </DialogPrimitive.Content>
            </DialogPortal>
        </Dialog>
    );
}

function ConteudoDoModal({ hoje, onGerar }: Pick<CalendarioPeriodoModalProps, "hoje" | "onGerar">) {
    // O mês anterior à esquerda e o atual à direita.
    const selecao = useCalendarioPeriodo(mesesAnteriores(hoje.slice(0, 7), 2)[0]);
    const { inicial, final, podeGerar, dias } = selecao;

    return (
        <>
            <div className="flex items-center gap-2.5">
                <DialogTitle className="font-titulo text-2xl leading-tight font-extrabold tracking-[-0.02em]">Período personalizado</DialogTitle>
                <DialogClose aria-label="Fechar"
                    className="ml-auto grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-background text-[#55607a] outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    <XIcon className="size-3.75" />
                </DialogClose>
            </div>
            <DialogDescription className="mt-0.5 mb-4 text-[13px] font-medium text-muted-foreground">
                Selecione o intervalo de datas para o relatório
            </DialogDescription>
            <CamposDoPeriodo selecao={selecao} />
            <GradeDoPeriodo selecao={selecao} hoje={hoje} meses={2} />
            <div className="mt-3.5 flex items-center gap-2">
                <span role="status" className={cn("mr-auto pl-1.5 text-[13px] font-semibold text-muted-foreground", dias !== null && "font-extrabold text-foreground")}>
                    {textoDoPeriodo(selecao, "Clique")}
                </span>
                <DialogClose asChild>
                    <Button variant="ghost" className="h-auto cursor-pointer rounded-full px-4.25 py-2.75 text-[13.5px] font-extrabold text-muted-foreground">
                        Cancelar
                    </Button>
                </DialogClose>
                <Button disabled={!podeGerar} onClick={() => inicial && final && onGerar(inicial, final)}
                    className="h-auto cursor-pointer rounded-full px-4.25 py-2.75 text-[13.5px] font-extrabold">
                    Gerar relatório
                </Button>
            </div>
        </>
    );
}
