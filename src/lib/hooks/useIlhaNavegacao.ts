"use client";

import { useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import { CONFIGURACOES, TELAS_CELULAR, estaEm } from "@/lib/utils/telas";

// Configurações abre pelas iniciais do topo, não pela ilha.
const TELAS_ILHA = TELAS_CELULAR.filter((t) => t.href !== CONFIGURACOES.href);

/**
 * Os itens da ilha do celular. O item tocado fica ativo na hora, sem esperar a rota nova
 * carregar, para a pílula andar junto com o toque; quando a rota muda, vale a rota.
 */
export function useIlhaNavegacao() {
    const pathname = usePathname();
    const [destino, setDestino] = useState<string | null>(null);
    const [pathnameAntes, setPathnameAntes] = useState(pathname);
    if (pathname !== pathnameAntes) {
        setPathnameAntes(pathname);
        setDestino(null);
    }

    return {
        itens: TELAS_ILHA.map(({ href, nome, icone, rotas = [href] }) => ({
            href,
            nome,
            icone,
            ativo: destino !== null ? destino === href : estaEm(pathname, rotas),
        })),
        escolher(href: string, evento: MouseEvent) {
            // Ctrl/Cmd/Shift ou botão do meio abrem em outra aba: esta tela não muda.
            if (evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
            setDestino(href);
        },
    };
}
