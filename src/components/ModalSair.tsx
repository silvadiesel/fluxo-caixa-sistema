"use client";

import { useRouter } from "next/navigation";
import { ConfirmModal } from "@/components/ConfirmModal";
import { useAuth } from "@/lib/hooks/useAuth";

function iniciais(nome: string) {
    const partes = nome.trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return "U";
    const primeira = partes[0][0];
    const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
    return (primeira + ultima).toUpperCase();
}

export function ModalSair({
    open,
    onOpenChange,
}: {
    open: boolean;
    onOpenChange(v: boolean): void;
}) {
    const router = useRouter();
    const { user, logout } = useAuth();
    const nome = user?.nome || "Usuário";

    const sair = () => {
        logout();
        onOpenChange(false);
        router.push("/login");
    };

    return (
        <ConfirmModal
            open={open}
            onOpenChange={onOpenChange}
            titulo="Sair da conta?"
            subtitulo="Você vai precisar entrar de novo com seu email e senha."
            textoConfirmar="Sair"
            onConfirmar={sair}
        >
            <div className="flex items-center gap-3 rounded-[18px] bg-background px-4 py-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-sm font-extrabold text-primary-foreground">
                    {iniciais(nome)}
                </span>
                <div className="min-w-0">
                    <b className="block truncate text-[15px] font-extrabold" title={nome}>
                        {nome}
                    </b>
                    <small
                        className="block truncate text-[12.5px] font-semibold text-muted-foreground"
                        title={user?.email}
                    >
                        {user?.email}
                    </small>
                </div>
            </div>
        </ConfirmModal>
    );
}
