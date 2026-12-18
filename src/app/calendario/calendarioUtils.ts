import dayjs from "@/lib/config/dayjs.config";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import { formatarValor } from "@/lib/utils/lancamento";
import { MESES } from "@/lib/utils/periodo";
import { centavos, diasAte, moeda, plural } from "@/lib/utils/resumoUtils";

export type Visao = "mes" | "semana" | "lista";
/** Os grupos de um dia: as pendentes de cada tipo, as despesas pagas e as receitas recebidas. */
export type TipoDaLista = ContaCalendario["tipo"] | "pagas" | "recebidas";
export type Situacao = "aPagar" | "aReceber" | "vencida" | "atrasada" | "paga" | "recebida";

type Datada = Pick<ContaCalendario, "tipo" | "data"> & { status?: ContaCalendario["status"] };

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
    if (conta.status === "pago") return conta.tipo === "despesa" ? "paga" : "recebida";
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
    if (s === "paga") return "Paga";
    if (s === "recebida") return "Recebida";
    return prazo(conta.data, hoje);
}

/** A conta com a situação e os prazos já calculados para o `hoje` da tela. */
export type ContaNaTela = ContaCalendario & {
    situacao: Situacao;
    /** Paga ou recebida: aparece apagada, depois das pendentes do dia, e só para leitura. */
    pago: boolean;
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
        pago: conta.status === "pago",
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

/** Os totais e resumos contam só as pendentes: são o que falta pagar e receber. As pagas só se contam. */
export function totaisDoDia(contas: ContaNaTela[]) {
    const pendentes = contas.filter((c) => !c.pago);
    const despesas = resumoDoTipo(pendentes.filter((c) => c.tipo === "despesa"));
    const receitas = resumoDoTipo(pendentes.filter((c) => c.tipo === "receita"));
    const pagas = {
        despesas: contas.filter((c) => c.pago && c.tipo === "despesa").length,
        receitas: contas.filter((c) => c.pago && c.tipo === "receita").length,
    };
    return { aPagar: despesas.valor, aReceber: receitas.valor, despesas, receitas, pagas };
}

/** "7 pagas", "3 recebidas" ou "7 pagas · 3 recebidas". */
export function textoPagas({ despesas, receitas }: { despesas: number; receitas: number }): string {
    return [
        despesas > 0 && plural(despesas, "paga", "pagas"),
        receitas > 0 && plural(receitas, "recebida", "recebidas"),
    ].filter(Boolean).join(" · ");
}

/**
 * Dois grupos dividem `vagas` etiquetas: o grupo com mais de 2 contas vira uma etiqueta de resumo ("6 despesas"); se
 * passar das vagas, o grupo com mais contas também vira resumo (no empate, o primeiro) e, se ainda não couber, o outro.
 */
export function tiposResumidos(despesas: number, receitas: number, vagas = 3): Record<ContaCalendario["tipo"], boolean> {
    const resumidos = { despesa: despesas > 2, receita: receitas > 2 };
    const etiquetas = () => (resumidos.despesa ? 1 : despesas) + (resumidos.receita ? 1 : receitas);
    if (etiquetas() > vagas) resumidos[receitas > despesas ? "receita" : "despesa"] = true;
    if (etiquetas() > vagas) resumidos[receitas > despesas ? "despesa" : "receita"] = true;
    return resumidos;
}

/** O grupo da conta: as pendentes por tipo, e as pagas separadas das recebidas. */
export const grupoDaConta = (conta: ContaNaTela): TipoDaLista =>
    conta.pago ? (conta.tipo === "despesa" ? "pagas" : "recebidas") : conta.tipo;

export type EtiquetaDoDia =
    | { tipo: "conta"; conta: ContaNaTela }
    | { tipo: "resumo"; grupo: TipoDaLista; quantidade: number; valor: number; situacao: Situacao };

const VAGAS_DA_CELULA = 3;

function etiquetasDoGrupo(contas: ContaNaTela[], grupo: TipoDaLista, resumir: boolean): EtiquetaDoDia[] {
    const doGrupo = contas.filter((c) => grupoDaConta(c) === grupo);
    if (doGrupo.length === 0) return [];
    if (!resumir) return doGrupo.map((conta) => ({ tipo: "conta", conta }));
    const emAtraso = doGrupo.some((c) => c.emAtraso);
    const situacao: Situacao = grupo === "despesa" ? (emAtraso ? "vencida" : "aPagar")
        : grupo === "receita" ? (emAtraso ? "atrasada" : "aReceber")
        : grupo === "pagas" ? "paga" : "recebida";
    return [{
        tipo: "resumo", grupo, situacao, quantidade: doGrupo.length,
        valor: centavos(doGrupo.reduce((soma, c) => soma + c.valor, 0)),
    }];
}

/**
 * As etiquetas da célula do mês, que cabe 3. As pendentes vêm primeiro, com a regra de `tiposResumidos`; as vagas que
 * sobram vão para as pagas e depois para as recebidas, com a mesma regra. O que não cabe fica só no painel do dia.
 */
export function etiquetasDoDia(contas: ContaNaTela[]): EtiquetaDoDia[] {
    const quantas = (grupo: TipoDaLista) => contas.filter((c) => grupoDaConta(c) === grupo).length;
    const pendentes = tiposResumidos(quantas("despesa"), quantas("receita"), VAGAS_DA_CELULA);
    const etiquetas = [
        ...etiquetasDoGrupo(contas, "despesa", pendentes.despesa),
        ...etiquetasDoGrupo(contas, "receita", pendentes.receita),
    ];
    const sobra = VAGAS_DA_CELULA - etiquetas.length;
    if (sobra >= 2) {
        const pagas = tiposResumidos(quantas("pagas"), quantas("recebidas"), sobra);
        etiquetas.push(...etiquetasDoGrupo(contas, "pagas", pagas.despesa), ...etiquetasDoGrupo(contas, "recebidas", pagas.receita));
    } else if (sobra === 1) {
        const grupo = quantas("pagas") > 0 ? "pagas" : "recebidas";
        etiquetas.push(...etiquetasDoGrupo(contas, grupo, quantas(grupo) > 1));
    }
    return etiquetas;
}

/** Um dia do calendário com as contas e os totais prontos. */
export type DiaCalendario = { data: string; contas: ContaNaTela[]; totais: ReturnType<typeof totaisDoDia> };

/** As pendentes do dia vêm primeiro; as pagas, apagadas, ficam por último. */
export function diaCalendario(data: string, contas: ContaNaTela[] = []): DiaCalendario {
    const ordenadas = [...contas.filter((c) => !c.pago), ...contas.filter((c) => c.pago)];
    return { data, contas: ordenadas, totais: totaisDoDia(ordenadas) };
}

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

/** O que falta pagar e receber: só as pendentes. `mes` = "YYYY-MM"; os dias da grade que são de outro mês não entram. */
export function totaisDoMes(contas: ContaCalendario[], mes: string): { aPagar: number; aReceber: number } {
    const doMes = contas.filter((c) => c.status !== "pago" && c.data.startsWith(mes));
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
    const { id, descricao, categoria, valor, data, observacoes, status } = conta;
    return { id, descricao, categoria, valor, data, observacoes, status };
}

export const CORES: Record<Situacao, { etiqueta: string; bolinha: string }> = {
    aPagar: { etiqueta: "bg-coral", bolinha: "bg-coral-forte" },
    aReceber: { etiqueta: "bg-lima", bolinha: "bg-lima-forte" },
    vencida: { etiqueta: "bg-vencida", bolinha: "bg-[#ff5a36]" },
    atrasada: { etiqueta: "bg-atrasada", bolinha: "bg-[#f2b600]" },
    // Apagadas: a cor do tipo bem clara e o texto esmaecido.
    paga: { etiqueta: "bg-coral/40 text-foreground/55", bolinha: "bg-coral-forte/40" },
    recebida: { etiqueta: "bg-lima/40 text-foreground/55", bolinha: "bg-lima-forte/40" },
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
    paga: ["Paga", "bg-lima text-lime-800"],
    recebida: ["Recebida", "bg-lima text-lime-800"],
};

const SEMANA_CURTA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

/** "Ter, 15/12"; o ano aparece quando não é o de hoje ("Sex, 20/11/2025"). */
export function diaCurto(data: string, hoje: string): string {
    const d = dayjs(data);
    return `${SEMANA_CURTA[d.day()]}, ${d.format(d.year() === dayjs(hoje).year() ? "DD/MM" : "DD/MM/YYYY")}`;
}

/** "terça-feira". */
export const diaDaSemana = (data: string) => dayjs(data).format("dddd");
