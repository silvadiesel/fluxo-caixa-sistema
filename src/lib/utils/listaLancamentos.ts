import dayjs from "@/lib/config/dayjs.config";
import type { Lancamento, TipoLancamento } from "@/lib/types/lancamento.types";
import type { ItemLista, OrdemLista, ResumoLancamentos, TotalQtd } from "@/lib/types/lancamentoLista.types";
import { parcelaDe } from "@/lib/utils/lancamento";
import { MESES } from "@/lib/utils/periodo";
import { mesCurto, variacaoPercentual } from "@/lib/utils/resumoUtils";

export function itemParaLancamento(item: ItemLista, tipo: TipoLancamento): Lancamento {
  return {
    id: item.id,
    tipo,
    descricao: item.descricao,
    categoria: item.categoria,
    valor: item.valor,
    data: item.data,
    status: item.status,
    observacoes: item.observacoes ?? null,
  };
}

export interface LinhaLancamento {
  item: ItemLista;
  titulo: string;
  parcela: string | null;
  atrasada: boolean;
  /** Mês abreviado ("out") quando o atraso começou em outro mês. */
  mesDoAtraso: string | null;
  podeBaixar: boolean;
}

export function linhaDoLancamento(item: ItemLista, hoje: string): LinhaLancamento {
  const parcela = parcelaDe(item.descricao);
  const semParcela = parcela ? item.descricao.slice(0, -(parcela.length + 2)).trimEnd() : item.descricao;
  const atrasada = ehAtrasada(item, hoje);
  const mesDoAtraso = atrasada && item.data.slice(0, 7) !== hoje.slice(0, 7) ? mesCurto(item.data) : null;
  return {
    item,
    titulo: semParcela || item.descricao,
    parcela,
    atrasada,
    mesDoAtraso,
    podeBaixar: item.status === "pendente",
  };
}

export type BlocoLista = "hoje" | "proximas" | "anteriores";

export interface DiaLista {
  data: string;
  itens: LinhaLancamento[];
  total: TotalQtd;
}

export interface GrupoLista {
  bloco: BlocoLista | null;
  dias: DiaLista[];
}

export function agruparLista(
  itens: ItemLista[],
  dias: Record<string, TotalQtd>,
  hoje: string,
  ordem: OrdemLista,
): GrupoLista[] {
  const porData = new Map<string, DiaLista>();
  for (const item of itens) {
    const linha = linhaDoLancamento(item, hoje);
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

export function ehAtrasada(item: ItemLista, hoje: string): boolean {
  return item.status === "pendente" && item.data < hoje;
}

export interface BarraMes {
  mes: string;
  pago: number;
  /** Altura em % da maior barra dos seis meses. */
  altura: number;
  atual: boolean;
}

export interface ComparacaoPeriodo {
  /** Sem valor no período anterior, não há base para comparar. */
  diferenca: number | null;
  variacao: number | null;
  barras: BarraMes[];
}

export function compararPeriodos(
  { comparacao, seisMeses }: Pick<ResumoLancamentos, "comparacao" | "seisMeses">,
  ultimoMes: string,
): ComparacaoPeriodo {
  const variacao = variacaoPercentual(comparacao.pago, comparacao.pagoAnterior);
  const maiorValor = Math.max(1, ...seisMeses.map(({ pago }) => pago));
  return {
    variacao,
    diferenca: variacao === null ? null : comparacao.pago - comparacao.pagoAnterior,
    barras: seisMeses.map(({ mes, pago }) => ({
      mes, pago, altura: pago / maiorValor * 100, atual: mes === ultimoMes,
    })),
  };
}

export type VariacaoCategoria = { direcao: "sobe" | "cai" | "igual"; percentual: number };

export function variacaoCategoria(valor: number, anterior: number): VariacaoCategoria | null {
  const variacao = variacaoPercentual(valor, anterior);
  if (variacao === null) return null;
  if (variacao === 0) return { direcao: "igual", percentual: 0 };
  return { direcao: variacao > 0 ? "sobe" : "cai", percentual: Math.abs(variacao) };
}

const MAXIMO_CATEGORIAS = 5;

export type CategoriaCartao = {
  categoria: string;
  valor: number;
  /** Largura da barra, em % da maior categoria. */
  largura: number;
  variacao: VariacaoCategoria | null;
};

/** As cinco maiores categorias (a API já manda em ordem decrescente), prontas para o cartão. */
export function categoriasDoCartao(porCategoria: ResumoLancamentos["porCategoria"]): CategoriaCartao[] {
  const maior = porCategoria[0]?.valor ?? 0;
  return porCategoria.slice(0, MAXIMO_CATEGORIAS).map(({ categoria, valor, valorAnterior }) => ({
    categoria,
    valor,
    largura: maior > 0 ? valor / maior * 100 : 0,
    variacao: variacaoCategoria(valor, valorAnterior),
  }));
}

export function contagemAtrasadas(quantidade: number, nomes: [string, string], atraso: [string, string]): string {
  const forma = quantidade === 1 ? 0 : 1;
  return `${quantidade} ${nomes[forma]} ${atraso[forma]}`;
}

export function textoAtrasadas(a: ResumoLancamentos["atrasadas"], nomes: [string, string], atraso: [string, string]): string {
  const contagem = contagemAtrasadas(a.quantidade, nomes, atraso);
  const meses = a.porMes.map(({ mes, quantidade }) =>
    `${quantidade} de ${MESES[Number(mes.slice(5, 7)) - 1].toLowerCase()}`,
  );
  return meses.length ? `${contagem} · ${meses.join(", ")}` : contagem;
}

export function complementoDoDia(data: string, hoje: string, quantidade: number, [nome, nomePlural]: [string, string]): string {
  const dia = dayjs(data);
  const diferenca = dia.diff(dayjs(hoje), "day");
  const dataCurta = `${dia.date()} ${MESES[dia.month()].slice(0, 3).toLowerCase()}`;
  if (diferenca === 0) {
    return `${dataCurta} · ${quantidade} ${quantidade === 1 ? nome : nomePlural}`;
  }
  if (diferenca === 1) return "em 1 dia";
  if (diferenca > 1) return `em ${diferenca} dias`;
  if (diferenca === -1) return dataCurta;
  return `${dataCurta} · há ${-diferenca} dias`;
}
