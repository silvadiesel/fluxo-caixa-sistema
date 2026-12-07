import dayjs from "@/lib/config/dayjs.config";
import type { FiltrosUrl } from "./filtrosUrl";
import { mesesAnteriores } from "./resumoUtils";

export interface Periodo {
  de: string;
  ate: string;
}

export const MESES = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
] as const;

export function ehUmMes(p: Periodo): boolean {
  return p.de === p.ate;
}

function anoInteiro(p: Periodo): boolean {
  return p.de.endsWith("-01") && p.ate === `${p.de.slice(0, 4)}-12`;
}

export function tituloPeriodo(p: Periodo): string {
  const [anoInicial, mesInicial] = p.de.split("-");
  const [anoFinal, mesFinal] = p.ate.split("-");
  const inicio = MESES[Number(mesInicial) - 1];
  const fim = MESES[Number(mesFinal) - 1];

  if (ehUmMes(p)) return `${inicio} ${anoInicial}`;
  if (anoInteiro(p)) return `Ano de ${anoInicial}`;

  const inicioAbreviado = inicio.slice(0, 3);
  const fimComAno = `${fim.slice(0, 3)} ${anoFinal}`;
  return anoInicial === anoFinal
    ? `${inicioAbreviado} – ${fimComAno}`
    : `${inicioAbreviado} ${anoInicial} – ${fimComAno}`;
}

export function tituloPeriodoCurto(p: Periodo): string {
  return anoInteiro(p) ? `${p.de.slice(0, 4)} inteiro` : tituloPeriodo(p);
}

// O resumo de receitas recusa períodos maiores; a URL é cortada aqui para a tela não cair.
export const MAXIMO_DE_MESES = 60;

export function periodoDaUrl(f: FiltrosUrl, hoje: string): Periodo {
  const ano = f.ano ?? hoje.slice(0, 4);
  if (f.mes === "todos") return { de: `${ano}-01`, ate: `${ano}-12` };

  const mes = f.mes?.padStart(2, "0") ?? hoje.slice(5, 7);
  const de = `${ano}-${mes}`;
  if (!f.ate || f.ate < de) return { de, ate: de };
  const limite = dayjs(`${de}-01`)
    .add(MAXIMO_DE_MESES - 1, "month")
    .format("YYYY-MM");
  return { de, ate: f.ate > limite ? limite : f.ate };
}

export function mesVizinho(p: Periodo, passo: -1 | 1): Periodo {
  if (!ehUmMes(p)) return p;

  const [ano, mes] = p.de.split("-").map(Number);
  const indice = ano * 12 + mes - 1 + passo;
  const anoVizinho = String(Math.floor(indice / 12)).padStart(4, "0");
  const mesVizinho = String((indice % 12) + 1).padStart(2, "0");
  const de = `${anoVizinho}-${mesVizinho}`;
  return { de, ate: de };
}

export function quantidadeDeMeses(de: string, ate: string): number {
  const [anoInicial, mesInicial] = de.split("-").map(Number);
  const [anoFinal, mesFinal] = ate.split("-").map(Number);
  return (anoFinal - anoInicial) * 12 + mesFinal - mesInicial + 1;
}

export function mesesDoIntervalo(de: string, ate: string): string[] {
  return mesesAnteriores(ate, quantidadeDeMeses(de, ate));
}

export function periodoAnterior(de: string, ate: string): Periodo {
  const quantidade = quantidadeDeMeses(de, ate);
  const meses = mesesAnteriores(ate, quantidade * 2);
  return { de: meses[0], ate: meses[quantidade - 1] };
}

export function limitesDoPeriodo(
  de: string,
  ate: string,
): { dataInicial: string; dataFinal: string } {
  return {
    dataInicial: `${de}-01`,
    dataFinal: dayjs(`${ate}-01`).endOf("month").format("YYYY-MM-DD"),
  };
}

export function periodoAnteriorDoRelatorio(
  dataInicial: string,
  dataFinal: string,
): { dataInicial: string; dataFinal: string } {
  const inicio = dayjs(dataInicial);
  const fim = dayjs(dataFinal);
  if (inicio.date() === 1 && fim.date() === fim.daysInMonth()) {
    const anterior = periodoAnterior(
      dataInicial.slice(0, 7),
      dataFinal.slice(0, 7),
    );
    return limitesDoPeriodo(anterior.de, anterior.ate);
  }
  const dias = fim.diff(inicio, "day") + 1;
  return {
    dataInicial: inicio.subtract(dias, "day").format("YYYY-MM-DD"),
    dataFinal: inicio.subtract(1, "day").format("YYYY-MM-DD"),
  };
}
