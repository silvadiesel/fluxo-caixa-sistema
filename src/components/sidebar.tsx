"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    ArrowDownRight,
    ArrowUpRight,
    Calendar,
    ChartNoAxesColumn,
    House,
    LogOut,
} from "lucide-react";
import { ModalSair } from "@/components/ModalSair";
import { useAuth } from "@/lib/hooks/useAuth";
import { cn } from "@/lib/utils";

const itens = [
    { href: "/", nome: "Início", icone: House },
    { href: "/receita", nome: "Receitas", icone: ArrowUpRight },
    { href: "/despesa", nome: "Despesas", icone: ArrowDownRight },
    { href: "/relatorio", nome: "Relatórios", icone: ChartNoAxesColumn },
    { href: "/calendario", nome: "Calendário", icone: Calendar },
];

function estaEm(pathname: string, href: string) {
    return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export const Sidebar = () => {
    const pathname = usePathname();
    const { user } = useAuth();
    const [sairAberto, setSairAberto] = useState(false);
    const nome = user?.nome || "Usuário";
    const emConfiguracao = estaEm(pathname, "/configuracao");

    return (
        <aside className="flex h-full w-[200px] shrink-0 flex-col gap-[3px] rounded-bloco bg-card px-3 pt-[22px] pb-3.5 text-foreground ring-1 ring-border">
            <div className="flex items-center gap-2 px-3 pb-[22px] font-titulo text-lg font-extrabold tracking-[-0.035em] whitespace-nowrap">
                <Image src="/marca/icone.png" alt="" width={25} height={26} className="h-[26px] w-auto" />
                <span>
                    {/* Sem o -3px do mockup: com a Bricolage do next/font o espaço já é estreito e as palavras colavam. */}
                    mabi <span className="font-bold text-muted-foreground">finanças</span>
                </span>
            </div>

            <nav className="flex flex-col gap-[3px]">
                {itens.map(({ href, nome: rotulo, icone: Icone }) => {
                    const ativo = estaEm(pathname, href);
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={ativo ? "page" : undefined}
                            className={cn(
                                "flex items-center gap-[11px] rounded-full px-3 py-[11px] text-[13.5px] font-bold text-muted-foreground transition-colors hover:text-foreground",
                                ativo && "bg-lima text-foreground",
                            )}
                        >
                            <Icone className="size-[18px] shrink-0" />
                            {rotulo}
                        </Link>
                    );
                })}
            </nav>

            <div
                className={cn(
                    "mt-auto flex items-center gap-2.5 rounded-full p-2.5",
                    emConfiguracao && "bg-lima",
                )}
            >
                <Link
                    href="/configuracao"
                    aria-current={emConfiguracao ? "page" : undefined}
                    className="flex min-w-0 flex-1 items-center gap-2.5 text-[13px] font-bold"
                >
                    <span
                        aria-hidden
                        className={cn(
                            "grid size-9 shrink-0 place-items-center rounded-full font-extrabold",
                            emConfiguracao ? "bg-white/70" : "bg-lima",
                        )}
                    >
                        {nome.charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0">
                        <span className="block truncate" title={nome}>
                            {nome}
                        </span>
                        <small
                            className={cn(
                                "block text-[11px] font-medium",
                                emConfiguracao ? "text-foreground" : "text-muted-foreground",
                            )}
                        >
                            Configurações
                        </small>
                    </span>
                </Link>
                <button
                    type="button"
                    aria-label="Sair"
                    title="Sair"
                    onClick={() => setSairAberto(true)}
                    className={cn(
                        "grid size-[34px] shrink-0 cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        emConfiguracao ? "bg-white/70" : "bg-background",
                    )}
                >
                    <LogOut className="size-[17px]" />
                </button>
            </div>

            <ModalSair open={sairAberto} onOpenChange={setSairAberto} />
        </aside>
    );
};
