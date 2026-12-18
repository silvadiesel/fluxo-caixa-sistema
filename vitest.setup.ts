import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import { getQueryClient } from "@/lib/config/queryClient";

// jsdom não implementa matchMedia; o falso responde a qualquer media query
// com o valor de `telaLarga` e avisa os ouvintes quando ele muda.
let telaLarga = true;
const ouvintes = new Set<(e: MediaQueryListEvent) => void>();

export function definirTelaLarga(larga: boolean) {
    telaLarga = larga;
    ouvintes.forEach((ouvinte) => ouvinte({ matches: larga } as MediaQueryListEvent));
}

// Os testes que rodam com `@vitest-environment node` (o PDF) não têm DOM para simular.
if (typeof window !== "undefined") {
    Object.defineProperty(window, "matchMedia", {
        writable: true,
        value: (query: string) => ({
            get matches() {
                return telaLarga;
            },
            media: query,
            onchange: null,
            addEventListener: (_: string, ouvinte: (e: MediaQueryListEvent) => void) =>
                ouvintes.add(ouvinte),
            removeEventListener: (_: string, ouvinte: (e: MediaQueryListEvent) => void) =>
                ouvintes.delete(ouvinte),
            addListener: () => {},
            removeListener: () => {},
            dispatchEvent: () => false,
        }),
    });

    // Popover (radix), Command (cmdk) e Drawer (vaul) usam APIs de layout que o jsdom não tem.
    globalThis.ResizeObserver ??= class {
        observe() {}
        unobserve() {}
        disconnect() {}
    };
    Element.prototype.scrollIntoView ??= () => {};
    Element.prototype.hasPointerCapture ??= () => false;
    Element.prototype.releasePointerCapture ??= () => {};
    Element.prototype.setPointerCapture ??= () => {};

    // O vaul injeta CSS com animação de saída, mas o jsdom nunca dispara `animationend`: o Presence
    // do Radix esperaria para sempre e a folha fechada ficaria montada, escondendo o resto da tela.
    const getComputedStyleOriginal = window.getComputedStyle.bind(window);
    window.getComputedStyle = (elemento, pseudo) =>
        new Proxy(getComputedStyleOriginal(elemento, pseudo), {
            get(estilo, chave) {
                if (chave === "animationName") return "none";
                const valor = Reflect.get(estilo, chave, estilo);
                return typeof valor === "function" ? valor.bind(estilo) : valor;
            },
        });
}

afterEach(() => {
    cleanup();
    // O cache do TanStack Query vive no módulo: um teste não pode ver os dados do anterior.
    getQueryClient().clear();
    telaLarga = true;
    ouvintes.clear();
});
