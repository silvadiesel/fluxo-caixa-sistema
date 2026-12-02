"use client";

import { useSyncExternalStore } from "react";

const CONSULTA = "(min-width: 1024px)";

function assinar(avisar: () => void) {
    const lista = window.matchMedia(CONSULTA);
    lista.addEventListener("change", avisar);
    return () => lista.removeEventListener("change", avisar);
}

export function useTelaLarga(): boolean {
    return useSyncExternalStore(
        assinar,
        () => window.matchMedia(CONSULTA).matches,
        () => false,
    );
}
