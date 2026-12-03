import { useState } from "react";
import { ehUmMes, mesVizinho, type Periodo } from "@/lib/utils/periodo";

type Opcoes = {
    periodo: Periodo;
    onChange(p: Periodo): void;
};

export function useSeletorPeriodo({ periodo, onChange }: Opcoes) {
    const [aberto, setAberto] = useState(false);
    const [ano, setAno] = useState(Number(periodo.de.slice(0, 4)));
    const [modoIntervalo, setModoIntervalo] = useState(false);
    const [inicio, setInicio] = useState<string | null>(null);

    function mudarAberto(open: boolean) {
        if (open) {
            setAno(Number(periodo.de.slice(0, 4)));
            setModoIntervalo(false);
            setInicio(null);
        }
        setAberto(open);
    }

    function aplicar(p: Periodo) {
        onChange(p);
        setAberto(false);
    }

    function escolherMes(mes: string) {
        if (!modoIntervalo) aplicar({ de: mes, ate: mes });
        else if (!inicio) setInicio(mes);
        else aplicar(inicio <= mes ? { de: inicio, ate: mes } : { de: mes, ate: inicio });
    }

    function alternarModo() {
        setModoIntervalo(!modoIntervalo);
        setInicio(null);
    }

    return {
        aberto, mudarAberto, ano, setAno, modoIntervalo, inicio,
        selecao: inicio ? { de: inicio, ate: inicio } : periodo,
        escolherMes, alternarModo,
        escolherAno: () => aplicar({ de: `${ano}-01`, ate: `${ano}-12` }),
        // As setas só andam mês a mês; com um intervalo escolhido ficam desligadas.
        setasAtivas: ehUmMes(periodo),
        irParaMesAnterior: () => onChange(mesVizinho(periodo, -1)),
        irParaProximoMes: () => onChange(mesVizinho(periodo, 1)),
    };
}
