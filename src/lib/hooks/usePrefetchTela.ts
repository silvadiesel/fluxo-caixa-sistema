import { useAuth } from "@/lib/hooks/useAuth";
import { prefetchTela } from "@/lib/utils/consultas";

/** Props de um link de navegação que adiantam os dados da tela no hover, no toque ou no foco. */
export function usePrefetchTela() {
    const { user, isLoading } = useAuth();
    // Como as telas, só busca depois de a sessão ser confirmada.
    const usuarioId = isLoading ? undefined : user?.id;
    return (href: string) => {
        const adiantar = () => void prefetchTela(href, usuarioId);
        return { onPointerEnter: adiantar, onFocus: adiantar };
    };
}
