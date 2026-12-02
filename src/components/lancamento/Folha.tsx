"use client";

import type { ReactNode } from "react";
import { Drawer as DrawerPrimitive } from "vaul";
import { Drawer, DrawerOverlay, DrawerPortal, DrawerTitle } from "@/components/ui/drawer";

type FolhaProps = {
    open: boolean;
    onOpenChange(v: boolean): void;
    titulo: string;
    children: ReactNode;
};

// Folha que sobe de baixo no celular. Monta o Content direto do vaul porque o DrawerContent
// do shadcn fixa a sobreposição preta e a alça larga, e o mockup pede outras.
export function Folha({ open, onOpenChange, titulo, children }: FolhaProps) {
    return (
        <Drawer open={open} onOpenChange={onOpenChange}>
            <DrawerPortal>
                <DrawerOverlay className="bg-primary/40 backdrop-blur-[3px]" />
                <DrawerPrimitive.Content
                    aria-describedby={undefined}
                    className="fixed inset-x-0 bottom-0 z-50 flex max-h-[86dvh] flex-col rounded-t-[28px] bg-card px-[18px] pt-2.5 pb-[calc(26px+env(safe-area-inset-bottom))] text-foreground outline-none"
                >
                    <div aria-hidden className="mx-auto mb-3.5 h-[5px] w-[42px] shrink-0 rounded-full bg-[#cfd6df]" />
                    <DrawerTitle className="mb-3 font-titulo text-xl font-extrabold tracking-[-0.01em]">
                        {titulo}
                    </DrawerTitle>
                    {children}
                </DrawerPrimitive.Content>
            </DrawerPortal>
        </Drawer>
    );
}

export const botaoFolhaCls =
    "flex-1 cursor-pointer rounded-full bg-background py-[15px] text-center text-[15px] font-extrabold outline-none focus-visible:ring-2 focus-visible:ring-ring";
