import type { OrdemLista } from "@/lib/types/receitaLista.types";
import type { useReceita } from "./useReceita";

type Tela = Pick<ReturnType<typeof useReceita>,
    "ordem" | "filtroCategoria" | "setOrdem" | "setFiltroCategoria" | "limparFiltros">;

/** Ordem e categoria ficam na folha "Filtrar e ordenar" do celular; `aoConcluir` fecha a folha. */
export function useFiltrosCelular(tela: Tela, aoConcluir: () => void) {
    function limparFiltros() {
        tela.limparFiltros();
        if (tela.ordem !== "hoje") tela.setOrdem("hoje");
        aoConcluir();
    }

    function aplicarFiltros(ordem: OrdemLista, categoria: string) {
        if (ordem !== tela.ordem) tela.setOrdem(ordem);
        if (categoria !== tela.filtroCategoria) tela.setFiltroCategoria(categoria);
        aoConcluir();
    }

    return {
        filtrosAtivos: Number(tela.ordem !== "hoje") + Number(tela.filtroCategoria !== "todas"),
        limparFiltros,
        aplicarFiltros,
    };
}
