"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/lib/hooks/useAuth";
import { ContextoBusca } from "@/lib/hooks/useBusca";
import { BuscaDialog } from "./BuscaDialog";

// Qualquer diálogo aberto (lançamento, sair, a própria busca) já prende o foco; abrir a busca
// por cima empilharia dois modais.
const haDialogoAberto = () => document.querySelector('[role="dialog"][data-state="open"]') !== null;

export function BuscaProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const [aberto, setAberto] = useState(false);

    const abrir = useCallback(() => setAberto(true), []);

    useEffect(() => {
        if (!user) return;
        const aoTeclar = (e: KeyboardEvent) => {
            if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== "k") return;
            if (haDialogoAberto()) return;
            e.preventDefault();
            setAberto(true);
        };
        window.addEventListener("keydown", aoTeclar);
        return () => window.removeEventListener("keydown", aoTeclar);
    }, [user]);

    const valor = useMemo(() => ({ abrir }), [abrir]);

    return (
        <ContextoBusca.Provider value={valor}>
            {children}
            <BuscaDialog open={aberto} onOpenChange={setAberto} />
        </ContextoBusca.Provider>
    );
}
