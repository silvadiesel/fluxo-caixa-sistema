"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useAuth } from "@/lib/hooks/useAuth";
import { ContextoBusca } from "@/lib/hooks/useBusca";
import { useTelaLarga } from "@/lib/hooks/useTelaLarga";
import { BuscaDialog } from "./BuscaDialog";
import { BuscaTelaCheia } from "./BuscaTelaCheia";

// Qualquer diálogo aberto (lançamento, sair, a própria busca) já prende o foco; abrir a busca
// por cima empilharia dois modais.
const haDialogoAberto = () => document.querySelector('[role="dialog"][data-state="open"]') !== null;

// Mesmo padrão do LancamentoProvider: `chave` recria a busca vazia a cada abertura e `larga`
// congela a versão (diálogo ou tela cheia) para girar o tablet não trocar a busca aberta.
type Pedido = { chave: number; larga: boolean };

export function BuscaProvider({ children }: { children: ReactNode }) {
    const { user } = useAuth();
    const larga = useTelaLarga();
    const largaRef = useRef(larga);
    useEffect(() => {
        largaRef.current = larga;
    }, [larga]);
    const [pedido, setPedido] = useState<Pedido>({ chave: 0, larga: true });
    const [aberto, setAberto] = useState(false);
    const Busca = pedido.larga ? BuscaDialog : BuscaTelaCheia;

    const abrir = useCallback(() => {
        setPedido((atual) => ({ chave: atual.chave + 1, larga: largaRef.current }));
        setAberto(true);
    }, []);

    useEffect(() => {
        if (!user) return;
        const aoTeclar = (e: KeyboardEvent) => {
            if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== "k") return;
            if (haDialogoAberto()) return;
            e.preventDefault();
            abrir();
        };
        window.addEventListener("keydown", aoTeclar);
        return () => window.removeEventListener("keydown", aoTeclar);
    }, [user, abrir]);

    const valor = useMemo(() => ({ abrir }), [abrir]);

    return (
        <ContextoBusca.Provider value={valor}>
            {children}
            <Busca key={pedido.chave} open={aberto} onOpenChange={setAberto} />
        </ContextoBusca.Provider>
    );
}
