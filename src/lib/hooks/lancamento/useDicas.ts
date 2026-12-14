import { useQuery } from "@tanstack/react-query";
import { getQueryClient } from "@/lib/config/queryClient";
import { useLancamento } from "@/lib/hooks/useLancamento";
import type { Dica, ModeloLancamento } from "@/lib/types/dicas.types";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { consultaDicas } from "@/lib/utils/consultas";
import type { Periodo } from "@/lib/utils/periodo";
import { mesesAnteriores, nomeDoMes } from "@/lib/utils/resumoUtils";

export type DicasTela = {
    /** `undefined` enquanto carrega ou com erro. */
    lista: Dica[] | undefined;
    erro: boolean;
    nomeDoMes: string;
    nomeDoMesAnterior: string;
    lancar(item: { modelo: ModeloLancamento; data: string }): void;
    verCategoria(categoria: string): void;
};

type Opcoes = {
    usuarioId: number | undefined;
    hoje: string;
    setPeriodo(periodo: Periodo): void;
    setFiltroCategoria(categoria: string): void;
};

/** As dicas são sempre do mês de hoje, qualquer que seja o período aberto na tela. */
export function useDicas(tipo: TipoLancamento, { usuarioId, hoje, setPeriodo, setFiltroCategoria }: Opcoes): DicasTela {
    const { abrirNovo } = useLancamento();
    const consulta = useQuery(consultaDicas(tipo, usuarioId, hoje), getQueryClient());
    const mes = hoje.slice(0, 7);
    const [mesAnterior] = mesesAnteriores(mes, 2);

    return {
        lista: consulta.data?.dicas,
        erro: consulta.isError,
        nomeDoMes: nomeDoMes(mes),
        nomeDoMesAnterior: nomeDoMes(mesAnterior),
        lancar: ({ modelo, data }) => abrirNovo(tipo, data, modelo),
        verCategoria: (categoria) => {
            setPeriodo({ de: mes, ate: mes });
            setFiltroCategoria(categoria);
        },
    };
}
