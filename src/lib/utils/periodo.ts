import { mesesAnteriores } from "./resumoUtils";

function quantidadeDeMeses(de: string, ate: string): number {
    const [anoInicial, mesInicial] = de.split("-").map(Number);
    const [anoFinal, mesFinal] = ate.split("-").map(Number);
    return (anoFinal - anoInicial) * 12 + mesFinal - mesInicial + 1;
}

export function mesesDoIntervalo(de: string, ate: string): string[] {
    return mesesAnteriores(ate, quantidadeDeMeses(de, ate));
}

export function periodoAnterior(de: string, ate: string): { de: string; ate: string } {
    const quantidade = quantidadeDeMeses(de, ate);
    const meses = mesesAnteriores(ate, quantidade * 2);
    return { de: meses[0], ate: meses[quantidade - 1] };
}

export function limitesDoPeriodo(de: string, ate: string): { dataInicial: string; dataFinal: string } {
    return { dataInicial: `${de}-01`, dataFinal: `${ate}-31` };
}
