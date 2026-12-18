"use client";

import { useAuth } from "@/lib/hooks/useAuth";
import { useTelaMedida } from "@/lib/hooks/useTelaLarga";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
    const { isAuthenticated, isLoading } = useAuth();
    const router = useRouter();
    const noNavegador = useTelaMedida();

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push("/login");
        }
    }, [isAuthenticated, isLoading, router]);

    // A tela só é montada no navegador: no HTML do servidor ela sairia com a data do build e o layout do celular.
    // Enquanto a sessão é conferida ela já aparece, com o carregando dela (skeleton, ou as bolinhas do Relatório).
    if (!noNavegador || (!isLoading && !isAuthenticated)) {
        return null;
    }

    return <>{children}</>;
}
