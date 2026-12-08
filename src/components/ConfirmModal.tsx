"use client";

import type { ReactNode } from "react";
import { XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogDescription,
    DialogOverlay,
    DialogPortal,
    DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { manterAbertoAoClicarNoAviso } from "@/lib/utils/avisos";

type ConfirmModalProps = {
    open: boolean;
    onOpenChange(v: boolean): void;
    titulo: string;
    subtitulo: string;
    children: ReactNode;
    // Sem texto, só sobra "Cancelar" (ex.: categoria em uso e já inativa: não há o que confirmar).
    textoConfirmar?: ReactNode;
    onConfirmar?(): void;
    variante?: "escuro" | "perigo" | "neutro";
    // Enquanto a ação confirma, os botões ficam desligados e o modal não fecha.
    ocupado?: boolean;
};

export function ConfirmModal({
    open,
    onOpenChange,
    titulo,
    subtitulo,
    children,
    textoConfirmar,
    onConfirmar,
    variante = "escuro",
    ocupado = false,
}: ConfirmModalProps) {
    return (
        <Dialog open={open} onOpenChange={(v) => { if (!ocupado) onOpenChange(v); }}>
            <DialogPortal>
                {/* O DialogContent do shadcn traz a própria sobreposição preta; o mockup pede a
                    tinta translúcida com desfoque, então o conteúdo é montado com o primitivo. */}
                <DialogOverlay className="bg-primary/30 backdrop-blur-[3px]" />
                <DialogPrimitive.Content onInteractOutside={manterAbertoAoClicarNoAviso} className="fixed top-1/2 left-1/2 z-50 w-110 max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-[28px] bg-card px-7 pt-6.5 pb-5.5 text-foreground shadow-[0_30px_70px_rgba(43,54,72,0.35)] outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
                    <div className="flex items-center gap-2.5">
                        <DialogTitle className="font-titulo text-2xl leading-tight font-extrabold tracking-[-0.02em]">
                            {titulo}
                        </DialogTitle>
                        <DialogClose
                            aria-label="Fechar"
                            disabled={ocupado}
                            className="ml-auto grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-background text-[#55607a] outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <XIcon className="size-3.75" />
                        </DialogClose>
                    </div>
                    <DialogDescription className="mt-0.5 mb-4 text-[13px] font-medium text-muted-foreground">
                        {subtitulo}
                    </DialogDescription>
                    {children}
                    <div className="mt-3.5 flex items-center gap-2">
                        <DialogClose asChild>
                            <Button
                                variant="ghost"
                                disabled={ocupado}
                                className="mr-auto h-auto rounded-full px-4.25 py-2.75 text-[13.5px] font-extrabold text-muted-foreground"
                            >
                                Cancelar
                            </Button>
                        </DialogClose>
                        {textoConfirmar && (
                            <Button
                                onClick={onConfirmar}
                                disabled={ocupado}
                                className={cn(
                                    "h-auto rounded-full px-4.25 py-2.75 text-[13.5px] font-extrabold",
                                    variante === "perigo" && "bg-[#e2543a] text-white hover:bg-[#e2543a]/90",
                                    variante === "neutro" && "bg-background text-foreground hover:bg-border",
                                )}
                            >
                                {textoConfirmar}
                            </Button>
                        )}
                    </div>
                </DialogPrimitive.Content>
            </DialogPortal>
        </Dialog>
    );
}
