"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";
import type { Lancamento, TipoLancamento } from "@/lib/types/lancamento.types";
import { useTelaLarga } from "@/lib/hooks/useTelaLarga";
import { LancamentoModal } from "./LancamentoModal";
import { LancamentoTelaCheia } from "./LancamentoTelaCheia";

type LancamentoContexto = {
    abrirNovo(tipo: TipoLancamento, dataInicial?: string): void;
    abrirEdicao(l: Lancamento): void;
    versao: number;
};

// `chave` muda a cada abertura e recria o formulário: sem ela, reabrir na animação de saída
// herdaria os campos do pedido anterior. `larga` congela a versão (modal ou tela cheia) na abertura:
// girar o tablet com o formulário aberto trocaria o componente e apagaria o que foi digitado.
type Pedido = {
    chave: number;
    larga: boolean;
    tipo: TipoLancamento;
    lancamento?: Lancamento;
    dataInicial?: string;
};

const Contexto = createContext<LancamentoContexto | null>(null);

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

    const abrirNovo = useCallback((tipo: TipoLancamento, dataInicial?: string) => {
        setPedido((atual) => ({
            chave: atual.chave + 1,
            larga: largaRef.current,
            tipo,
            dataInicial,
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
        <Contexto.Provider value={valor}>
            {children}
            <Formulario
                key={pedido.chave}
                tipo={pedido.tipo}
                lancamento={pedido.lancamento}
                dataInicial={pedido.dataInicial}
                open={aberto}
                onOpenChange={setAberto}
                onSalvo={() => setVersao((v) => v + 1)}
            />
        </Contexto.Provider>
    );
}

export function useLancamento() {
    const contexto = useContext(Contexto);
    if (!contexto) throw new Error("useLancamento must be used inside LancamentoProvider");
    return contexto;
}
