import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// jsdom não implementa matchMedia; o falso responde a qualquer media query
// com o valor de `telaLarga` e avisa os ouvintes quando ele muda.
let telaLarga = true;
const ouvintes = new Set<(e: MediaQueryListEvent) => void>();

export function definirTelaLarga(larga: boolean) {
    telaLarga = larga;
    ouvintes.forEach((ouvinte) => ouvinte({ matches: larga } as MediaQueryListEvent));
}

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

// Popover (radix) e Command (cmdk) usam APIs de layout que o jsdom não tem.
globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
};
Element.prototype.scrollIntoView ??= () => {};
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.releasePointerCapture ??= () => {};

afterEach(() => {
    cleanup();
    telaLarga = true;
    ouvintes.clear();
});
