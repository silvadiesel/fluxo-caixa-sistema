import dayjs from "@/lib/config/dayjs.config";
import type { Lancamento } from "@/lib/types/lancamento.types";
import type { OrdemLista, ResumoReceitas, TotalQtd } from "@/lib/types/receitaLista.types";
import type { ReceitaDadosUI } from "@/lib/types/receitaModal.types";
import { parcelaDe } from "@/lib/utils/lancamento";
import { MESES } from "@/lib/utils/periodo";
import { mesCurto, variacaoPercentual } from "@/lib/utils/resumoUtils";

export type StatusUI = "todos" | "Recebido" | "Pendente" | "Cancelado";
export type StatusAPI = "pago" | "pendente" | "cancelado";

export const uiToApiStatus: Record<Exclude<StatusUI, "todos">, StatusAPI> = {
  Recebido: "pago",
  Pendente: "pendente",
  Cancelado: "cancelado",
};

export const apiToUiStatus: Record<StatusAPI, Exclude<StatusUI, "todos">> = {
  pago: "Recebido",
  pendente: "Pendente",
  cancelado: "Cancelado",
};

export function receitaParaLancamento(receita: ReceitaDadosUI): Lancamento {
  return {
    id: receita.id,
    tipo: "receita",
    descricao: receita.descricao,
    categoria: receita.categoria,
    valor: receita.valor,
    data: receita.data,
    status: uiToApiStatus[receita.status],
    observacoes: receita.observacoes ?? null,
  };
}

export type SituacaoReceita = "Recebido" | "Pendente" | "Atrasada" | "Cancelado";

export interface LinhaReceita {
  receita: ReceitaDadosUI;
  /** Descrição sem o "(n/N)" da parcela. */
  titulo: string;
  parcela: string | null;
  situacao: SituacaoReceita;
  /** Mês abreviado ("out") quando a receita está atrasada desde outro mês. */
  mesDoAtraso: string | null;
  /** Categoria com o aviso de atraso, como a linha do celular mostra. */
  categoriaComAtraso: string;
  podeReceber: boolean;
}

export function linhaDaReceita(receita: ReceitaDadosUI, hoje: string): LinhaReceita {
  const parcela = parcelaDe(receita.descricao);
  const semParcela = parcela ? receita.descricao.slice(0, -(parcela.length + 2)).trimEnd() : receita.descricao;
  const atrasada = ehAtrasada(receita, hoje);
  const mesDoAtraso = atrasada && receita.data.slice(0, 7) !== hoje.slice(0, 7) ? mesCurto(receita.data) : null;
  return {
    receita,
    titulo: semParcela || receita.descricao,
    parcela,
    situacao: atrasada ? "Atrasada" : receita.status,
    mesDoAtraso,
    categoriaComAtraso: atrasada ? `${receita.categoria} · atrasada${mesDoAtraso ? ` de ${mesDoAtraso}` : ""}` : receita.categoria,
    podeReceber: receita.status === "Pendente",
  };
}

export type BlocoLista = "hoje" | "proximas" | "anteriores";

export interface DiaLista {
  data: string;
  itens: LinhaReceita[];
  total: TotalQtd;
}

export interface GrupoLista {
  bloco: BlocoLista | null;
  dias: DiaLista[];
}

export function agruparLista(
  itens: ReceitaDadosUI[],
  dias: Record<string, TotalQtd>,
  hoje: string,
  ordem: OrdemLista,
): GrupoLista[] {
  const porData = new Map<string, DiaLista>();
  for (const item of itens) {
    const linha = linhaDaReceita(item, hoje);
    const dia = porData.get(item.data);
    if (dia) {
      dia.itens.push(linha);
    } else {
      porData.set(item.data, { data: item.data, itens: [linha], total: dias[item.data] });
    }
  }

  const lista = [...porData.values()];
  if (ordem !== "hoje") return [{ bloco: null, dias: lista }];

  const grupos: GrupoLista[] = [
    { bloco: "hoje", dias: lista.filter(({ data }) => data === hoje) },
    { bloco: "proximas", dias: lista.filter(({ data }) => data > hoje) },
    { bloco: "anteriores", dias: lista.filter(({ data }) => data < hoje) },
  ];
  return grupos.filter((grupo) => grupo.dias.length > 0);
}

export function ehAtrasada(r: ReceitaDadosUI, hoje: string): boolean {
  return r.status === "Pendente" && r.data < hoje;
}

export interface BarraMes {
  mes: string;
  recebido: number;
  /** Altura em % da maior barra dos seis meses. */
  altura: number;
  atual: boolean;
}

export interface ComparacaoPeriodo {
  /** null quando o período anterior não recebeu nada: não há base para comparar. */
  diferenca: number | null;
  variacao: number | null;
  barras: BarraMes[];
}

export function compararPeriodos(
  { comparacao, seisMeses }: Pick<ResumoReceitas, "comparacao" | "seisMeses">,
  ultimoMes: string,
): ComparacaoPeriodo {
  const variacao = variacaoPercentual(comparacao.recebido, comparacao.recebidoAnterior);
  const maiorValor = Math.max(1, ...seisMeses.map(({ recebido }) => recebido));
  return {
    variacao,
    diferenca: variacao === null ? null : comparacao.recebido - comparacao.recebidoAnterior,
    barras: seisMeses.map(({ mes, recebido }) => ({
      mes, recebido, altura: recebido / maiorValor * 100, atual: mes === ultimoMes,
    })),
  };
}

export function contagemAtrasadas(quantidade: number): string {
  return quantidade === 1 ? "1 receita atrasada" : `${quantidade} receitas atrasadas`;
}

export function textoAtrasadas(a: ResumoReceitas["atrasadas"]): string {
  const contagem = contagemAtrasadas(a.quantidade);
  const meses = a.porMes.map(({ mes, quantidade }) =>
    `${quantidade} de ${MESES[Number(mes.slice(5, 7)) - 1].toLowerCase()}`,
  );
  return meses.length ? `${contagem} · ${meses.join(", ")}` : contagem;
}

export function complementoDoDia(data: string, hoje: string, quantidade: number): string {
  const dia = dayjs(data);
  const diferenca = dia.diff(dayjs(hoje), "day");
  const dataCurta = `${dia.date()} ${MESES[dia.month()].slice(0, 3).toLowerCase()}`;
  if (diferenca === 0) {
    return `${dataCurta} · ${quantidade} ${quantidade === 1 ? "receita" : "receitas"}`;
  }
  if (diferenca === 1) return "em 1 dia";
  if (diferenca > 1) return `em ${diferenca} dias`;
  if (diferenca === -1) return dataCurta;
  return `${dataCurta} · há ${-diferenca} dias`;
}
