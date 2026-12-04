import { useState } from "react";
import type { Categoria } from "@/lib/hooks/useCategorias";
import type { OrdemLista } from "@/lib/types/lancamentoLista.types";
import { semAcento } from "@/lib/utils/lancamento";

export function useRascunhoFiltros(ordem: OrdemLista, categoria: string, categorias: Categoria[]) {
    const [ordemEscolhida, setOrdem] = useState(ordem);
    const [categoriaEscolhida, setCategoria] = useState(categoria);
    const [busca, setBusca] = useState("");
    const termo = semAcento(busca.trim());
    const visiveis = categorias.filter(({ nome }) => semAcento(nome).includes(termo));

    return { ordemEscolhida, setOrdem, categoriaEscolhida, setCategoria, busca, setBusca, visiveis };
}
