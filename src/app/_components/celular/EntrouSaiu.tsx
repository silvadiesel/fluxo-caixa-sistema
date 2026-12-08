import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { TotaisDoMes } from "@/lib/types/resumo.types";
import { moeda, plural } from "@/lib/utils/resumoUtils";
import { LoadingDots } from "@/components/lancamento/lista/LoadingDots";
import { IconeTipo } from "./IconeTipo";

type Props = {
    entradas: TotaisDoMes | undefined;
    saidas: TotaisDoMes | undefined;
    variacaoEntradas: number | null;
    variacaoSaidas: number | null;
    erro: boolean;
    carregando: boolean;
};

function variacao(v: number | null) {
    if (v === null) return "";
    const seta = v > 0 ? "▲ " : v < 0 ? "▼ " : "";
    return ` · ${seta}${Math.abs(v)}%`;
}

function Linha({
    tipo,
    nome,
    texto,
    valor,
    carregando,
}: {
    tipo: TipoLancamento;
    nome: string;
    texto: string;
    valor: string;
    carregando: boolean;
}) {
    return (
        <li className="flex items-center gap-2.75 border-t border-[#e3e8ee] py-3 first:border-t-0 first:pt-0.5 last:pb-0.5">
            <IconeTipo tipo={tipo} />
            <span className="min-w-0 flex-1">
                <b className="block text-[14.5px] font-bold">{nome}</b>
                <span className="block truncate text-xs font-semibold text-muted-foreground" title={texto}>
                    {texto}
                </span>
            </span>
            <b className="font-titulo text-[19px] font-extrabold tracking-[-0.02em] whitespace-nowrap tabular-nums">
                {carregando ? <LoadingDots /> : valor}
            </b>
        </li>
    );
}

export function EntrouSaiu({ entradas, saidas, variacaoEntradas, variacaoSaidas, erro, carregando }: Props) {
    const texto = (totais: TotaisDoMes | undefined, singular: string, varios: string, v: number | null) =>
        erro ? "Não foi possível carregar" : totais ? `${plural(totais.quantidadePagos, singular, varios)}${variacao(v)}` : "\u00a0";

    return (
        <section aria-label="Entrou e saiu no mês" className="rounded-3xl bg-card p-4 ring-1 ring-border">
            <ul>
                <Linha
                    tipo="receita"
                    nome="Entrou"
                    texto={texto(entradas, "receita", "receitas", variacaoEntradas)}
                    valor={moeda(entradas?.pago)}
                    carregando={carregando}
                />
                <Linha
                    tipo="despesa"
                    nome="Saiu"
                    texto={texto(saidas, "despesa", "despesas", variacaoSaidas)}
                    valor={moeda(saidas?.pago)}
                    carregando={carregando}
                />
            </ul>
        </section>
    );
}
