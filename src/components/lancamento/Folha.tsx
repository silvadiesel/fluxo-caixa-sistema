"use client";

import type { ReactNode } from "react";
import { Drawer as DrawerPrimitive } from "vaul";
import { Drawer, DrawerOverlay, DrawerPortal, DrawerTitle } from "@/components/ui/drawer";
import { manterAbertoAoClicarNoAviso } from "@/lib/utils/avisos";

type FolhaProps = {
    open: boolean;
    onOpenChange(v: boolean): void;
    titulo: string;
    /** Linha pequena acima do título ("2 contas"). */
    sobretitulo?: string;
    /** Botão na linha do título, à direita. */
    acao?: ReactNode;
    children: ReactNode;
};

// Folha que sobe de baixo no celular. Monta o Content direto do vaul porque o DrawerContent
// do shadcn fixa a sobreposição preta e a alça larga, e o mockup pede outras.
export function Folha({ open, onOpenChange, titulo, sobretitulo, acao, children }: FolhaProps) {
    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <DrawerPortal>
                <DrawerOverlay className="bg-primary/40 backdrop-blur-[3px]" />
                <DrawerPrimitive.Content
                    aria-describedby={undefined}
                    onInteractOutside={manterAbertoAoClicarNoAviso}
                    className="fixed inset-x-0 bottom-0 z-50 flex max-h-[calc(var(--altura-tela)*0.86)] flex-col rounded-t-[28px] bg-card px-4.5 pt-2.5 pb-[calc(26px+env(safe-area-inset-bottom))] text-foreground outline-none"
                >
                    <div aria-hidden className="mx-auto mb-3.5 h-1.25 w-10.5 shrink-0 rounded-full bg-[#cfd6df]" />
                    {sobretitulo && (
                        <p className="text-[11px] font-extrabold tracking-[0.07em] text-muted-foreground uppercase">{sobretitulo}</p>
                    )}
                    <div className="mb-3 flex items-center gap-2.5">
                        <DrawerTitle className="font-titulo text-xl font-extrabold tracking-[-0.01em]">
                            {titulo}
                        </DrawerTitle>
                        {acao}
                    </div>
                    {children}
                </DrawerPrimitive.Content>
            </DrawerPortal>
        </Drawer>
    );
}

export const botaoFolhaCls =
    "flex-1 cursor-pointer rounded-full bg-background py-3.75 text-center text-[15px] font-extrabold outline-none focus-visible:ring-2 focus-visible:ring-ring";
