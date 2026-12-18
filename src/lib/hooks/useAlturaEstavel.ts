import { useLayoutEffect, useRef } from "react";

// Enquanto a resposta nova não chega, o bloco mantém a altura que tinha com dados,
// para a tela não encolher e voltar a cada filtro ou busca. Com `chave`, a altura fica guardada
// na aba (por largura de janela), e o F5 ou a volta à tela já começam nela.
export function useAlturaEstavel<T extends HTMLElement>(aguardando: boolean, chave?: string) {
    const ref = useRef<T>(null);
    const ultimaAltura = useRef(0);

    useLayoutEffect(() => {
        const elemento = ref.current;
        if (!elemento) return;
        const guardada = chave ? `altura-estavel:${chave}:${window.innerWidth}` : null;
        if (aguardando) {
            const altura = ultimaAltura.current || Number(guardada && sessionStorage.getItem(guardada)) || 0;
            elemento.style.minHeight = `${altura}px`;
            return;
        }
        elemento.style.minHeight = "";
        ultimaAltura.current = elemento.offsetHeight;
        if (guardada) sessionStorage.setItem(guardada, String(elemento.offsetHeight));
    });

    return ref;
}
