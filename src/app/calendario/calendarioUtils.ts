import dayjs from "@/lib/config/dayjs.config";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import { formatarValor } from "@/lib/utils/lancamento";
import { MESES } from "@/lib/utils/periodo";
import { centavos, diasAte, moeda, plural } from "@/lib/utils/resumoUtils";

export type Visao = "mes" | "semana" | "lista";
export type Situacao = "aPagar" | "aReceber" | "vencida" | "atrasada";

type Datada = Pick<ContaCalendario, "tipo" | "data">;

const YMD = "YYYY-MM-DD";

/** Mês e Lista pedem a grade inteira do mês; a Semana, de domingo a sábado. */
export function intervaloDaVisao(visao: Visao, referencia: string): { inicio: string; fim: string } {
    const ref = dayjs(referencia);
    if (visao === "semana") {
        return { inicio: ref.day(0).format(YMD), fim: ref.day(6).format(YMD) };
    }
    return {
        inicio: ref.startOf("month").day(0).format(YMD),
        fim: ref.endOf("month").day(6).format(YMD),
    };
}

// O dayjs limita o dia ao somar meses: 31/01 + 1 mês = 28/02.
export function moverReferencia(visao: Visao, referencia: string, passo: -1 | 1): string {
    const ref = dayjs(referencia);
    if (visao === "semana") return ref.add(7 * passo, "day").format(YMD);
    return ref.add(passo, "month").format(YMD);
}

const nomeDoMes = (d: dayjs.Dayjs) => MESES[d.month()];
const mesCurto = (d: dayjs.Dayjs) => nomeDoMes(d).slice(0, 3).toLowerCase();

export function textoDoPeriodo(visao: Visao, referencia: string): string {
    const ref = dayjs(referencia);
    if (visao !== "semana") return `${nomeDoMes(ref)} ${ref.year()}`;

    const inicio = ref.day(0);
    const fim = ref.day(6);
    const ate = `${fim.date()} ${mesCurto(fim)} ${fim.year()}`;
    if (inicio.year() !== fim.year()) return `${inicio.date()} ${mesCurto(inicio)} ${inicio.year()} – ${ate}`;
    if (inicio.month() !== fim.month()) return `${inicio.date()} ${mesCurto(inicio)} – ${ate}`;
    return `${inicio.date()} – ${ate}`;
}

export function situacao(conta: Datada, hoje: string): Situacao {
    const emAtraso = diasAte(conta.data, hoje) < 0;
    if (conta.tipo === "despesa") return emAtraso ? "vencida" : "aPagar";
    return emAtraso ? "atrasada" : "aReceber";
}

export function prazo(data: string, hoje: string): string {
    const dias = diasAte(data, hoje);
    if (dias === 0) return "Hoje";
    if (dias > 0) return `em ${plural(dias, "dia", "dias")}`;
    return `${plural(-dias, "dia", "dias")} de atraso`;
}

export function textoPrazo(conta: Datada, hoje: string): string {
    const s = situacao(conta, hoje);
    if (s === "vencida") return `Vencida · ${prazo(conta.data, hoje)}`;
    if (s === "atrasada") return `Atrasada · ${prazo(conta.data, hoje)}`;
    return prazo(conta.data, hoje);
}

/** A conta com a situação e os prazos já calculados para o `hoje` da tela. */
export type ContaNaTela = ContaCalendario & {
    situacao: Situacao;
    emAtraso: boolean;
    /** "Hoje", "em 3 dias", "2 dias de atraso". */
    prazo: string;
    /** O prazo com "Vencida · " ou "Atrasada · " na frente quando está em atraso. */
    textoPrazo: string;
};

export function contaNaTela(conta: ContaCalendario, hoje: string): ContaNaTela {
    const s = situacao(conta, hoje);
    return {
        ...conta,
        situacao: s,
        emAtraso: s === "vencida" || s === "atrasada",
        prazo: prazo(conta.data, hoje),
        textoPrazo: textoPrazo(conta, hoje),
    };
}

function resumoDoTipo(contas: ContaNaTela[]) {
    return {
        quantidade: contas.length,
        valor: centavos(contas.reduce((soma, c) => soma + c.valor, 0)),
        emAtraso: contas.some((c) => c.emAtraso),
    };
}

export function totaisDoDia(contas: ContaNaTela[]) {
    const despesas = resumoDoTipo(contas.filter((c) => c.tipo === "despesa"));
    const receitas = resumoDoTipo(contas.filter((c) => c.tipo === "receita"));
    return { aPagar: despesas.valor, aReceber: receitas.valor, despesas, receitas };
}

/**
 * Na célula do mês, o tipo com mais de 2 contas vira uma etiqueta de resumo ("6 despesas"). A célula cabe 3 etiquetas:
 * se passar disso, o tipo com mais contas também vira resumo (no empate, as despesas).
 */
export function tiposResumidos(despesas: number, receitas: number): Record<ContaCalendario["tipo"], boolean> {
    const resumidos = { despesa: despesas > 2, receita: receitas > 2 };
    const etiquetas = (resumidos.despesa ? 1 : despesas) + (resumidos.receita ? 1 : receitas);
    if (etiquetas > 3) resumidos[receitas > despesas ? "receita" : "despesa"] = true;
    return resumidos;
}

/** Um dia do calendário com as contas e os totais prontos. */
export type DiaCalendario = { data: string; contas: ContaNaTela[]; totais: ReturnType<typeof totaisDoDia> };

export const diaCalendario = (data: string, contas: ContaNaTela[] = []): DiaCalendario =>
    ({ data, contas, totais: totaisDoDia(contas) });

export function diasDoCalendario(contas: ContaCalendario[], hoje: string): Map<string, DiaCalendario> {
    const porData = new Map<string, ContaNaTela[]>();
    for (const conta of contas) {
        const doDia = porData.get(conta.data);
        if (doDia) doDia.push(contaNaTela(conta, hoje));
        else porData.set(conta.data, [contaNaTela(conta, hoje)]);
    }
    return new Map([...porData].map(([data, doDia]) => [data, diaCalendario(data, doDia)]));
}

/** Os sete dias da semana da referência, de domingo a sábado. */
export function diasDaSemana(referencia: string, diaDe: (data: string) => DiaCalendario): DiaCalendario[] {
    const domingo = dayjs(referencia).day(0);
    return Array.from({ length: 7 }, (_, i) => diaDe(domingo.add(i, "day").format(YMD)));
}

/** Os dias do mês da referência que têm conta, em ordem; os dias da grade de outro mês ficam de fora. */
export function diasDaLista(referencia: string, dias: Map<string, DiaCalendario>): DiaCalendario[] {
    const mes = referencia.slice(0, 7);
    return [...dias.values()].filter((dia) => dia.data.startsWith(mes)).sort((a, b) => a.data.localeCompare(b.data));
}

/** "− R$ 189,90" ou "+ R$ 4.340,00". */
export const dinheiroDaConta = (conta: ContaCalendario) => `${conta.tipo === "receita" ? "+" : "−"} ${moeda(conta.valor)}`;

/** `mes` = "YYYY-MM"; os dias da grade que são de outro mês não entram. */
export function totaisDoMes(contas: ContaCalendario[], mes: string): { aPagar: number; aReceber: number } {
    const doMes = contas.filter((c) => c.data.startsWith(mes));
    const soma = (tipo: ContaCalendario["tipo"]) =>
        centavos(doMes.filter((c) => c.tipo === tipo).reduce((total, c) => total + c.valor, 0));
    return { aPagar: soma("despesa"), aReceber: soma("receita") };
}

/** "189,90" e "4.200": os centavos só aparecem quando existem. */
export function valorCurto(valor: number): string {
    return formatarValor(valor).replace(/,00$/, "");
}

const umaCasa = (n: number) => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });

/** Regra do celular: "980", "2,9 mil", "125 mil", "1,2 mi". */
export function valorAbreviado(valor: number): string {
    if (valor >= 999_500) return `${umaCasa(valor / 1_000_000)} mi`;
    if (valor >= 99_950) return `${Math.round(valor / 1000).toLocaleString("pt-BR")} mil`;
    if (valor >= 999.5) return `${umaCasa(valor / 1000)} mil`;
    return String(Math.round(valor));
}

export function contaParaItem(conta: ContaCalendario): ItemLista {
    const { id, descricao, categoria, valor, data, observacoes } = conta;
    return { id, descricao, categoria, valor, data, observacoes, status: "pendente" };
}

export const CORES: Record<Situacao, { etiqueta: string; bolinha: string }> = {
    aPagar: { etiqueta: "bg-coral", bolinha: "bg-coral-forte" },
    aReceber: { etiqueta: "bg-lima", bolinha: "bg-lima-forte" },
    vencida: { etiqueta: "bg-vencida", bolinha: "bg-[#ff5a36]" },
    atrasada: { etiqueta: "bg-atrasada", bolinha: "bg-[#f2b600]" },
};

/** "15 de dezembro de 2026". */
export function dataPorExtenso(data: string): string {
    const d = dayjs(data);
    return `${d.date()} de ${nomeDoMes(d).toLowerCase()} de ${d.year()}`;
}

/** "15 de dezembro", com " · hoje" quando é o dia de hoje. */
export function tituloDoDia(data: string, hoje: string): string {
    const d = dayjs(data);
    return `${d.date()} de ${nomeDoMes(d).toLowerCase()}${data === hoje ? " · hoje" : ""}`;
}

/** Selo de status da conta aberta, no computador e no celular. */
export const STATUS_CONTA: Record<Situacao, readonly [string, string]> = {
    aPagar: ["Pendente", "bg-pendente text-[#7a5a00]"],
    aReceber: ["Pendente", "bg-pendente text-[#7a5a00]"],
    vencida: ["Vencida", "bg-coral text-[#9a3412]"],
    atrasada: ["Atrasada", "bg-atrasada text-[#7a5a00]"],
};

const SEMANA_CURTA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

/** "Ter, 15/12"; o ano aparece quando não é o de hoje ("Sex, 20/11/2025"). */
export function diaCurto(data: string, hoje: string): string {
    const d = dayjs(data);
    return `${SEMANA_CURTA[d.day()]}, ${d.format(d.year() === dayjs(hoje).year() ? "DD/MM" : "DD/MM/YYYY")}`;
}

/** "terça-feira". */
export const diaDaSemana = (data: string) => dayjs(data).format("dddd");
