import { useState } from "react";
import type { Periodo } from "@/lib/utils/periodo";

export function useRascunhoPeriodo(periodo: Periodo) {
    const [ano, setAno] = useState(Number(periodo.de.slice(0, 4)));
    const [meses, setMeses] = useState(() => ({
        de: Number(periodo.de.slice(5)),
        ate: periodo.ate.slice(0, 4) === periodo.de.slice(0, 4) ? Number(periodo.ate.slice(5)) : 12,
    }));
    const [varios, setVarios] = useState(periodo.de !== periodo.ate);
    const [escolhendoFinal, setEscolhendoFinal] = useState(false);

    function mudarModo(variosMeses: boolean) {
        if (!variosMeses) setMeses({ de: meses.de, ate: meses.de });
        setVarios(variosMeses);
        setEscolhendoFinal(false);
    }

    function escolherMes(mes: number) {
        if (varios && escolhendoFinal) {
            setMeses({ de: Math.min(meses.de, mes), ate: Math.max(meses.de, mes) });
            setEscolhendoFinal(false);
        } else {
            setMeses({ de: mes, ate: mes });
            setEscolhendoFinal(varios);
        }
    }

    function escolherAnoInteiro() {
        mudarModo(true);
        setMeses({ de: 1, ate: 12 });
    }

    const de = `${ano}-${String(meses.de).padStart(2, "0")}`;
    const ate = `${ano}-${String(meses.ate).padStart(2, "0")}`;

    return {
        ano, setAno, meses, varios, escolhendoFinal, mudarModo, escolherMes, escolherAnoInteiro,
        rascunho: { de, ate },
    };
}
