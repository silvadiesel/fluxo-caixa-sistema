"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIlhaNavegacao } from "@/lib/hooks/useIlhaNavegacao";
import { usePrefetchTela } from "@/lib/hooks/usePrefetchTela";
import { FolhaNovoLancamento } from "./FolhaNovoLancamento";
import { ICONES_TELA } from "./iconesTela";

export function IlhaNavegacao() {
    const { itens, escolher } = useIlhaNavegacao();
    const [folhaAberta, setFolhaAberta] = useState(false);
    const adiantar = usePrefetchTela();

    return (
        <>
            <div className="fixed inset-x-3.5 bottom-[calc(18px+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-100 items-center gap-2.5 lg:hidden">
                <nav
                    aria-label="Navegação principal"
                    className="flex flex-1 items-center gap-1 rounded-full bg-card p-1.75 shadow-[0_0_0_1px_#dbe2ea,0_14px_30px_rgba(43,54,72,.22)]"
                >
                    {itens.map(({ href, nome, icone, ativo }) => {
                        const Icone = ICONES_TELA[icone];
                        return (
                            <Link
                                key={href}
                                href={href}
                                {...adiantar(href)}
                                aria-label={nome}
                                aria-current={ativo ? "page" : undefined}
                                onClick={(e) => escolher(href, e)}
                                className={cn(
                                    // Abaixo de 400px os ícones estreitam: com "Lançamentos" aberto, a ilha empurrava o + para fora da tela.
                                    "flex h-12 min-w-12 max-[400px]:min-w-8.75 grow-0 items-center justify-center gap-1.75 rounded-full text-xs font-extrabold text-muted-foreground outline-none transition-[flex-grow,background-color,color] duration-300 ease-out focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                                    ativo && "grow bg-primary px-4 text-white max-[400px]:px-3",
                                )}
                            >
                                <Icone className={cn("size-5.5 shrink-0 transition-colors duration-300 motion-reduce:transition-none", ativo && "text-lima")} />
                                {ativo && (
                                    <span className="animate-in duration-300 fade-in-0 slide-in-from-left-1 motion-reduce:animate-none">
                                        {nome}
                                    </span>
                                )}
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
