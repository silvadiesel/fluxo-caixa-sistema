"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { invalidarCache } from "@/lib/config/queryClient";
import type { ModeloLancamento } from "@/lib/types/dicas.types";
import type { Lancamento, TipoLancamento } from "@/lib/types/lancamento.types";
import { ContextoLancamento } from "@/lib/hooks/useLancamento";
import { useTelaLarga } from "@/lib/hooks/useTelaLarga";
import { LancamentoModal } from "./LancamentoModal";
import { LancamentoTelaCheia } from "./LancamentoTelaCheia";

// `chave` muda a cada abertura e recria o formulário: sem ela, reabrir na animação de saída
// herdaria os campos do pedido anterior. `larga` congela a versão (modal ou tela cheia) na abertura:
// girar o tablet com o formulário aberto trocaria o componente e apagaria o que foi digitado.
type Pedido = {
    chave: number;
    larga: boolean;
    tipo: TipoLancamento;
    lancamento?: Lancamento;
    dataInicial?: string;
    modelo?: ModeloLancamento;
};

export function LancamentoProvider({ children }: { children: ReactNode }) {
    const larga = useTelaLarga();
    const largaRef = useRef(larga);
    useEffect(() => {
        largaRef.current = larga;
    }, [larga]);
    const [pedido, setPedido] = useState<Pedido>({ chave: 0, larga: false, tipo: "despesa" });
    const [aberto, setAberto] = useState(false);
    const [versao, setVersao] = useState(0);
    const Formulario = pedido.larga ? LancamentoModal : LancamentoTelaCheia;

    const abrirNovo = useCallback((tipo: TipoLancamento, dataInicial?: string, modelo?: ModeloLancamento) => {
        setPedido((atual) => ({
            chave: atual.chave + 1,
            larga: largaRef.current,
            tipo,
            dataInicial,
            modelo,
        }));
        setAberto(true);
    }, []);

    const abrirEdicao = useCallback((lancamento: Lancamento) => {
        setPedido((atual) => ({
            chave: atual.chave + 1,
            larga: largaRef.current,
            tipo: lancamento.tipo,
            lancamento,
        }));
        setAberto(true);
    }, []);

    const valor = useMemo(() => ({ abrirNovo, abrirEdicao, versao }), [abrirNovo, abrirEdicao, versao]);

    return (
        <ContextoLancamento.Provider value={valor}>
            {children}
            <Formulario
                key={pedido.chave}
                tipo={pedido.tipo}
                lancamento={pedido.lancamento}
                dataInicial={pedido.dataInicial}
                modelo={pedido.modelo}
                open={aberto}
                onOpenChange={setAberto}
                onSalvo={() => {
                    void invalidarCache();
                    setVersao((v) => v + 1);
                }}
            />
        </ContextoLancamento.Provider>
    );
}
