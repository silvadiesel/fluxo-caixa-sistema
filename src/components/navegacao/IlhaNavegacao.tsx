"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { CONFIGURACOES, TELAS_CELULAR } from "@/lib/utils/telas";
import { FolhaNovoLancamento } from "./FolhaNovoLancamento";
import { ICONES_TELA } from "./iconesTela";

// Configurações abre pelas iniciais do topo, não pela ilha.
const itens = TELAS_CELULAR.filter((t) => t.href !== CONFIGURACOES.href);

function estaEm(pathname: string, rotas: string[]) {
    return rotas.some((rota) =>
        rota === "/" ? pathname === "/" : pathname === rota || pathname.startsWith(`${rota}/`),
    );
}

export function IlhaNavegacao() {
    const pathname = usePathname();
    const [folhaAberta, setFolhaAberta] = useState(false);

    return (
        <>
            <div className="fixed inset-x-3.5 bottom-[calc(18px+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-160 items-center gap-2.5 lg:hidden">
                <nav
                    aria-label="Navegação principal"
                    className="flex flex-1 items-center justify-between rounded-full bg-card p-1.75 shadow-[0_0_0_1px_#dbe2ea,0_14px_30px_rgba(43,54,72,.22)]"
                >
                    {itens.map(({ href, nome, icone, rotas = [href] }) => {
                        const Icone = ICONES_TELA[icone];
                        const ativo = estaEm(pathname, rotas);
                        return (
                            <Link
                                key={href}
                                href={href}
                                aria-label={nome}
                                aria-current={ativo ? "page" : undefined}
                                className={cn(
                                    "flex h-12 min-w-12 items-center justify-center gap-1.75 rounded-full text-xs font-extrabold text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    ativo && "bg-primary pr-4 pl-3.5 text-white",
                                )}
                            >
                                <Icone className={cn("size-5.5 shrink-0", ativo && "text-lima")} />
                                {ativo && <span>{nome}</span>}
                            </Link>
                        );
                    })}
                </nav>
                <button
                    type="button"
                    aria-label="Novo lançamento"
                    onClick={() => setFolhaAberta(true)}
                    className="grid size-15.5 shrink-0 cursor-pointer place-items-center rounded-full bg-lima text-foreground shadow-[0_0_0_1px_#c5ec7e,0_14px_30px_rgba(43,54,72,.22)] outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <Plus className="size-7" />
                </button>
            </div>

            <FolhaNovoLancamento open={folhaAberta} onOpenChange={setFolhaAberta} />
        </>
    );
}
