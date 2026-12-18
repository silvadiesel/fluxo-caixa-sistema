import { useState } from "react";
import { diasAte } from "@/lib/utils/resumoUtils";

type Selecao = { inicial: string | null; final: string | null };

/**
 * Regra de clique do calendário de período: o 1º clique marca a inicial e o 2º a final; uma data anterior
 * à inicial troca a inicial; com as duas marcadas, um novo clique recomeça.
 */
export function useCalendarioPeriodo(mesInicial: string) {
    const [{ inicial, final }, setSelecao] = useState<Selecao>({ inicial: null, final: null });
    const [mesVisivel, setMesVisivel] = useState(mesInicial);

    function clicar(data: string) {
        setSelecao((atual) => {
            if (!atual.inicial || atual.final || data < atual.inicial) return { inicial: data, final: null };
            return { inicial: atual.inicial, final: data };
        });
    }

    const dias = inicial && final ? diasAte(final, inicial) + 1 : null;
    const texto: "inicial" | "final" | "pronto" = !inicial ? "inicial" : !final ? "final" : "pronto";

    return {
        inicial,
        final,
        mesVisivel,
        clicar,
        /** Recebe o mês de destino ("YYYY-MM"): pelo teclado o calendário pula um ano de uma vez. */
        mudarMes: setMesVisivel,
        dias,
        podeGerar: dias !== null,
        texto,
        limpar: () => setSelecao({ inicial: null, final: null }),
    };
}
