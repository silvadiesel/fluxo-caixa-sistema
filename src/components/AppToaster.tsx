"use client";

import { Check, LoaderCircle, TriangleAlert, Undo2, X } from "lucide-react";
import { Toaster } from "sonner";
import { useTelaLarga } from "@/lib/hooks/useTelaLarga";

const acimaDaIlha = "calc(96px + env(safe-area-inset-bottom))";

export function AppToaster() {
    const telaLarga = useTelaLarga();

    return (
        <Toaster
            position="bottom-center"
            offset={{ bottom: telaLarga ? 22 : acimaDaIlha }}
            // Abaixo de 600px o sonner estica a lista e o aviso na largura da tela; sem margem lateral e com
            // left/w-max forçados, a pílula fica do tamanho do texto e centrada como no computador.
            mobileOffset={{ bottom: acimaDaIlha, left: 0, right: 0 }}
            gap={8}
            containerAriaLabel="Avisos"
            // Com modal ou folha aberta o Radix desliga o clique no body; sem isto o "Tentar de novo" do aviso
            // não recebe o clique, que cai na sobreposição e fecha a confirmação.
            style={{ pointerEvents: "auto" }}
            icons={{
                success: <Check role="img" aria-hidden={false} aria-label="Sucesso" size={14} strokeWidth={3} />,
                info: <Undo2 role="img" aria-hidden={false} aria-label="Informação" size={14} strokeWidth={3} />,
                warning: <TriangleAlert role="img" aria-hidden={false} aria-label="Atenção" size={14} strokeWidth={3} />,
                error: <X role="img" aria-hidden={false} aria-label="Erro" size={14} strokeWidth={3} />,
                loading: <LoaderCircle role="img" aria-hidden={false} aria-label="Carregando" size={14} className="motion-safe:animate-spin" />,
            }}
            toastOptions={{
                unstyled: true,
                duration: 4000,
                closeButtonAriaLabel: "Fechar",
                classNames: {
                    toast: "left-1/2! flex w-max! max-w-[calc(var(--largura-tela)-32px)] -translate-x-1/2 items-center gap-2.5 rounded-full bg-primary py-2 pr-2.5 pl-2 font-sans text-sm font-bold text-white shadow-[0_14px_30px_rgba(43,54,72,0.28)]",
                    description: "text-[12.5px] font-semibold text-[#b8c2cf]",
                    icon: "grid size-6.5 shrink-0 place-items-center rounded-full bg-border text-primary",
                    success: "**:data-icon:bg-lima",
                    error: "**:data-icon:bg-vencida",
                    loading: "**:data-icon:bg-lima",
                    actionButton: "shrink-0 cursor-pointer rounded-full bg-white/10 px-3 py-1.75 text-[13px] font-extrabold text-lima",
                    closeButton: "static! order-last grid! size-8! shrink-0 cursor-pointer place-items-center border-0! bg-transparent! text-[#b8c2cf]! transform-none!",
                },
            }}
        />
    );
}
