import type { Dica } from "@/lib/types/dicas.types";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { parcelaDe } from "@/lib/utils/lancamento";
import { centavos, mesesAnteriores, variacaoPercentual } from "@/lib/utils/resumoUtils";

/** Lançamento não cancelado que entra no cálculo das dicas. */
export type LinhaDica = { descricao: string; categoria: string; valor: number; data: string; status: "pago" | "pendente" };

type EntradaDicas = {
    tipo: TipoLancamento;
    hoje: string;
    /** Do 1º dia de 3 meses antes até o fim do mês atual. */
    linhas: LinhaDica[];
    /** Só nas despesas: receitas recebidas no mês atual até hoje e no anterior até o corte. */
    recebidas?: { atual: number; anterior: number };
};

const ultimoDia = (mes: string) => {
    const [ano, numero] = mes.split("-").map(Number);
    return new Date(Date.UTC(ano, numero, 0)).getUTCDate();
};

/** O mesmo dia de `ymd` no mês `mes`, ou o último dia dele quando não existe. */
function mesmoDiaEm(mes: string, ymd: string): string {
    const dia = Math.min(Number(ymd.slice(8, 10)), ultimoDia(mes));
    return `${mes}-${String(dia).padStart(2, "0")}`;
}

export function corteDoMesAnterior(hoje: string): string {
    const [anterior] = mesesAnteriores(hoje.slice(0, 7), 2);
    return mesmoDiaEm(anterior, hoje);
}

const somar = (linhas: LinhaDica[]) => centavos(linhas.reduce((total, l) => total + l.valor, 0));
// Para baixo: "100%" com algo ainda faltando contradiria o "Faltam" da mesma frase.
const percentual = (parte: number, todo: number) => Math.floor((parte / todo) * 100);

function somaPorCategoria(linhas: LinhaDica[]) {
    const somas = new Map<string, number>();
    for (const l of linhas) somas.set(l.categoria, (somas.get(l.categoria) ?? 0) + l.valor);
    return somas;
}

export function montarDicas({ tipo, hoje, linhas, recebidas }: EntradaDicas): Dica[] {
    const [m3, m2, m1, atual] = mesesAnteriores(hoje.slice(0, 7), 4);
    const corte = corteDoMesAnterior(hoje);
    const doMes = (mes: string) => linhas.filter((l) => l.data.startsWith(mes));
    const noMes = doMes(atual);
    const noMesAteHoje = noMes.filter((l) => l.data <= hoje);
    const anteriorAteCorte = doMes(m1).filter((l) => l.data <= corte);
    const dicas: Dica[] = [];

    // Ainda não lançadas: categoria com lançamento fora parcela em cada um dos 3 meses anteriores e nada no atual.
    const foraParcela = (mes: string) => doMes(mes).filter((l) => parcelaDe(l.descricao) === null);
    const categoriasDe = (lista: LinhaDica[]) => new Set(lista.map((l) => l.categoria));
    const emM3 = categoriasDe(foraParcela(m3));
    const emM2 = categoriasDe(foraParcela(m2));
    const usadasAgora = categoriasDe(noMes);
    const recentes = [...foraParcela(m1)].sort((a, b) => b.data.localeCompare(a.data));
    const vistas = new Set<string>();
    const faltando = recentes.flatMap((l) => {
        if (vistas.has(l.categoria) || !emM3.has(l.categoria) || !emM2.has(l.categoria) || usadasAgora.has(l.categoria)) return [];
        vistas.add(l.categoria);
        return [{
            categoria: l.categoria,
            modelo: { descricao: l.descricao, categoria: l.categoria, valor: l.valor },
            data: mesmoDiaEm(atual, l.data),
        }];
    });
    if (faltando.length > 0) {
        dicas.push({ tipo: "faltando", categorias: faltando.sort((a, b) => b.modelo.valor - a.modelo.valor) });
    }

    // Categoria que mais mudou, em reais, entre o mês atual até hoje e o anterior até o mesmo dia.
    const somasAtuais = somaPorCategoria(noMesAteHoje);
    const somasAnteriores = somaPorCategoria(anteriorAteCorte);
    let maiorMudanca: Extract<Dica, { tipo: "categoria" }> | undefined;
    for (const [categoria, valorAtual] of somasAtuais) {
        const valorAnterior = somasAnteriores.get(categoria);
        if (!valorAnterior || !valorAtual) continue;
        const variacao = variacaoPercentual(valorAtual, valorAnterior);
        if (!variacao) continue;
        const diferenca = Math.abs(valorAtual - valorAnterior);
        if (maiorMudanca && diferenca <= Math.abs(maiorMudanca.atual - maiorMudanca.anterior)) continue;
        maiorMudanca = {
            tipo: "categoria", categoria, atual: centavos(valorAtual), anterior: centavos(valorAnterior),
            variacao, diaCorte: Number(hoje.slice(8, 10)),
        };
    }
    if (maiorMudanca) dicas.push(maiorMudanca);

    if (tipo === "despesa") {
        const pagas = (lista: LinhaDica[]) => somar(lista.filter((l) => l.status === "pago"));
        if (recebidas && recebidas.atual > 0) {
            dicas.push({
                tipo: "proporcaoDespesas",
                percentual: percentual(pagas(noMesAteHoje), recebidas.atual),
                percentualAnterior: recebidas.anterior > 0 ? percentual(pagas(anteriorAteCorte), recebidas.anterior) : null,
            });
        }
    } else {
        const lancado = somar(noMes);
        const recebido = somar(noMes.filter((l) => l.status === "pago"));
        if (lancado > 0) {
            dicas.push({ tipo: "proporcaoReceitas", percentual: percentual(recebido, lancado), faltam: centavos(lancado - recebido) });
        }
    }

    const maior = [...noMes].sort((a, b) => b.valor - a.valor || a.data.localeCompare(b.data))[0];
    if (maior) dicas.push({ tipo: "maior", descricao: maior.descricao, valor: maior.valor, data: maior.data });

    return dicas;
}
