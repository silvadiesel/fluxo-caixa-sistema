"use client";

import { useSyncExternalStore } from "react";

const CONSULTA = "(min-width: 1024px)";

function assinar(avisar: () => void) {
    const lista = window.matchMedia(CONSULTA);
    lista.addEventListener("change", avisar);
    return () => lista.removeEventListener("change", avisar);
}

const nadaAAssinar = () => () => {};

/** No servidor e na hidratação a largura não é conhecida e o useTelaLarga responde false; depois disso, true. */
export function useTelaMedida(): boolean {
    return useSyncExternalStore(nadaAAssinar, () => true, () => false);
}

export function useTelaLarga(): boolean {
    return useSyncExternalStore(
        assinar,
        () => window.matchMedia(CONSULTA).matches,
        () => false,
    );
}
