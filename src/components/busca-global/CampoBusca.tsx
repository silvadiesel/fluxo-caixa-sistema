"use client";

import { Search } from "lucide-react";
import { useBusca } from "@/lib/hooks/useBusca";
import { Tecla } from "./Tecla";

export function CampoBusca() {
    const { abrir } = useBusca();
    return (
        <button
            type="button"
            onClick={abrir}
            aria-keyshortcuts="Control+K Meta+K"
            className="ml-auto flex min-w-72.5 cursor-pointer items-center gap-2.25 rounded-full bg-card py-2.25 pr-3 pl-3.5 text-[13.5px] font-semibold text-muted-foreground ring-1 ring-border"
        >
            <Search aria-hidden className="size-4.5 shrink-0" />
            Buscar em tudo…
            <Tecla className="ml-auto">Ctrl K</Tecla>
        </button>
    );
}
