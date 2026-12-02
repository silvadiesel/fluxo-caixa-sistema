"use client";

import { createContext, useContext } from "react";

export type BuscaContexto = {
    abrir(): void;
};

export const ContextoBusca = createContext<BuscaContexto | null>(null);

export function useBusca() {
    const contexto = useContext(ContextoBusca);
    if (!contexto) throw new Error("useBusca must be used inside BuscaProvider");
    return contexto;
}
