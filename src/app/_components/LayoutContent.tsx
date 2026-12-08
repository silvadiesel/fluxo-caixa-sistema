"use client";

import type React from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/navegacao/sidebar";
import { IlhaNavegacao } from "@/components/navegacao/IlhaNavegacao";
import { CONFIGURACOES } from "@/lib/utils/telas";

export function LayoutContent({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isLoginPage = pathname === "/login";

    if (isLoginPage) {
        return <>{children}</>;
    }

    return (
        <div className="flex h-(--altura-tela) gap-3.5 bg-pontilhado lg:py-3.5 lg:pl-3.5">
            <div className="hidden lg:block">
                <Sidebar />
            </div>

            {/* Abaixo de 1024px o respiro fica dentro da área que rola, para o topo da tela inicial
                poder ir até a borda com margem negativa sem ser cortado. A partir de 1024px o respiro
                da direita também fica dentro, para a barra de rolagem não cobrir os cartões.
                O `relative` prende aqui os `absolute` sem pai posicionado (o `sr-only`), que senão
                aumentam a altura da página e criam uma segunda rolagem. */}
            <div className="relative min-w-0 flex-1 overflow-auto p-3.5 pb-30 lg:p-0 lg:pr-3.5">{children}</div>

            {/* Em Configurações o botão fixo da seção ocupa o pé e a volta é pela seta do topo. */}
            {pathname !== CONFIGURACOES.href && <IlhaNavegacao />}
        </div>
    );
}
