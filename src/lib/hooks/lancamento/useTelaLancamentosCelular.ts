import { useState } from "react";
import { useAlturaEstavel } from "@/lib/hooks/useAlturaEstavel";
import { useBusca } from "@/lib/hooks/useBusca";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import type { LinhaLancamento } from "@/lib/utils/listaLancamentos";
import { ehUmMes } from "@/lib/utils/periodo";
import { useFiltrosCelular } from "./useFiltrosCelular";
import type { useTelaLancamentos } from "./useTelaLancamentos";

type Tela = Pick<ReturnType<typeof useTelaLancamentos>,
    "editar" | "erro" | "carregando" | "itens" | "resumo" | "periodo" | "page" | "totalPaginas">
    & Parameters<typeof useFiltrosCelular>[0];

type FolhaAberta =
    | { tipo: "periodo" | "filtros" }
    | { tipo: "conta"; linha: LinhaLancamento }
    | { tipo: "baixa" | "exclusao"; item: ItemLista }
    | null;

export function useTelaLancamentosCelular(tela: Tela) {
    const [folha, setFolha] = useState<FolhaAberta>(null);
    const { abrir: buscar } = useBusca();
    const fechar = () => setFolha(null);
    const filtros = useFiltrosCelular(tela, fechar);

    const resumo = tela.erro ? null : tela.resumo;
    const temItens = tela.itens.length > 0;
    // Ao trocar filtro, o resumo some um instante antes de `carregando` ligar.
    const aguardando = !resumo && !tela.erro;
    const carregando = tela.carregando || aguardando;
    const refTotal = useAlturaEstavel<HTMLElement>(aguardando);
    const refLista = useAlturaEstavel<HTMLDivElement>(aguardando);

    return {
        ...filtros,
        folha,
        resumo,
        refTotal,
        refLista,
        umMes: ehUmMes(tela.periodo),
        quantidadeAtrasadas: resumo?.atrasadas.quantidade ?? 0,
        temItens,
        carregando,
        mostrarItens: !tela.erro && temItens,
        mostrarCarregando: !tela.erro && carregando,
        mostrarVazio: !tela.erro && !carregando && !temItens,
        mostrarVerMais: !tela.erro && !carregando && temItens && tela.page < tela.totalPaginas,
        buscar,
        fechar,
        mudarFolhaAberta: (aberta: boolean) => { if (!aberta) fechar(); },
        abrirPeriodo: () => setFolha({ tipo: "periodo" }),
        abrirFiltros: () => setFolha({ tipo: "filtros" }),
        abrirConta: (linha: LinhaLancamento) => setFolha({ tipo: "conta", linha }),
        abrirBaixa: (item: ItemLista) => setFolha({ tipo: "baixa", item }),
        abrirExclusao: (item: ItemLista) => setFolha({ tipo: "exclusao", item }),
        editar(item: ItemLista) {
            fechar();
            tela.editar(item);
        },
    };
}
