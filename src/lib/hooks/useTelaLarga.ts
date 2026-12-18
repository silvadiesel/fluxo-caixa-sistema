"use client";

import { useSyncExternalStore } from "react";

const LARGA = "(min-width: 1024px)";
const TABLET = "(min-width: 768px)";

// Uma função por consulta, criada fora do render: com uma nova a cada render o useSyncExternalStore
// cancelaria e refaria a inscrição no matchMedia toda vez.
function assinatura(consulta: string) {
    return (avisar: () => void) => {
        const lista = window.matchMedia(consulta);
        lista.addEventListener("change", avisar);
        return () => lista.removeEventListener("change", avisar);
    };
}

const assinarLarga = assinatura(LARGA);
const assinarTablet = assinatura(TABLET);

function useConsulta(consulta: string, assinar: ReturnType<typeof assinatura>): boolean {
    return useSyncExternalStore(assinar, () => window.matchMedia(consulta).matches, () => false);
}

const nadaAAssinar = () => () => {};

/** No servidor e na hidratação a largura não é conhecida e o useTelaLarga responde false; depois disso, true. */
export function useTelaMedida(): boolean {
    return useSyncExternalStore(nadaAAssinar, () => true, () => false);
}

export function useTelaLarga(): boolean {
    return useConsulta(LARGA, assinarLarga);
}

/** Tablet em pé para cima (768px): abaixo de 1024px usa o layout do celular, mas abre as dicas na caixa. */
export function useTelaTablet(): boolean {
    return useConsulta(TABLET, assinarTablet);
}
