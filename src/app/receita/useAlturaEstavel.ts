import { useLayoutEffect, useRef } from "react";

// Enquanto a resposta nova não chega, o bloco mantém a altura que tinha com dados,
// para a tela não encolher e voltar a cada filtro ou busca.
export function useAlturaEstavel<T extends HTMLElement>(aguardando: boolean) {
    const ref = useRef<T>(null);
    const ultimaAltura = useRef(0);

    useLayoutEffect(() => {
        const elemento = ref.current;
        if (!elemento) return;
        if (aguardando) {
            elemento.style.minHeight = `${ultimaAltura.current}px`;
            return;
        }
        elemento.style.minHeight = "";
        ultimaAltura.current = elemento.offsetHeight;
    });

    return ref;
}
