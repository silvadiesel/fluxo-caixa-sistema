import { Fragment, type ReactNode } from "react";
import type { DicasTela } from "@/lib/hooks/lancamento/useDicas";
import type { Dica } from "@/lib/types/dicas.types";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { cn } from "@/lib/utils";
import { moeda, moedaInteira } from "@/lib/utils/resumoUtils";
import { LoadingDots } from "./LoadingDots";

type DicasConteudoProps = {
    tipo: TipoLancamento;
    dicas: DicasTela;
    /** Fecha a caixa ou a folha depois de lançar ou de ver uma categoria. */
    onAcao(): void;
};

const acao = "cursor-pointer rounded-full bg-card px-2.75 py-1.25 text-xs font-extrabold shadow-[0_0_0_1px_var(--color-border)] outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** "A", "A e B", "A, B e C", com cada nome em negrito. */
function listaEmNegrito(nomes: string[]) {
    return nomes.map((nome, i) => (
        <Fragment key={nome}>
            {i > 0 && (i === nomes.length - 1 ? " e " : ", ")}
            <b className="font-extrabold">{nome}</b>
        </Fragment>
    ));
}

function Cartao({ icone, cor, children }: { icone: string; cor: string; children: ReactNode }) {
    return (
        <li className="flex gap-2.75 rounded-2xl bg-background px-3.5 py-3 text-[13.5px] leading-[1.4] font-semibold">
            <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-[10px] font-titulo text-sm font-extrabold", cor)}>
                {icone}
            </span>
            <div className="min-w-0 flex-1">{children}</div>
        </li>
    );
}

export function DicasConteudo({ tipo, dicas, onAcao }: DicasConteudoProps) {
    const { lista, erro, nomeDoMes: mes, nomeDoMesAnterior: anterior } = dicas;
    const despesa = tipo === "despesa";
    const plural = despesa ? "despesas" : "receitas";

    function cartao(dica: Dica) {
        switch (dica.tipo) {
            case "faltando":
                return (
                    <Cartao key={dica.tipo} icone="?" cor="bg-pendente">
                        <p>
                            Todo mês você lança em {listaEmNegrito(dica.categorias.map((c) => c.categoria))}, que ainda não {dica.categorias.length === 1 ? "tem" : "têm"} nada em {mes}.
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {dica.categorias.map((item) => (
                                <button key={item.categoria} type="button" title={item.categoria}
                                    className={cn(acao, "max-w-full truncate")}
                                    onClick={() => { dicas.lancar(item); onAcao(); }}>
                                    + {item.categoria}
                                </button>
                            ))}
                        </div>
                    </Cartao>
                );
            case "categoria":
                return (
                    <Cartao key={dica.tipo} icone={dica.variacao > 0 ? "▲" : "▼"} cor="bg-coral">
                        <p>
                            <b className="font-extrabold">{dica.categoria}</b> {dica.variacao > 0 ? "subiu" : "caiu"} {Math.abs(dica.variacao)}% contra {anterior} até
                            o dia {dica.diaCorte}: de {moedaInteira(dica.anterior)} para {moedaInteira(dica.atual)}.
                        </p>
                        <button type="button" className="mt-1.5 cursor-pointer text-[12.5px] font-extrabold underline outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            onClick={() => { dicas.verCategoria(dica.categoria); onAcao(); }}>
                            Ver essas {plural}
                        </button>
                    </Cartao>
                );
            case "proporcaoDespesas":
                return (
                    <Cartao key={dica.tipo} icone="%" cor="bg-coral">
                        <p>
                            As despesas pagas já consomem <b className="font-extrabold">{dica.percentual}% das entradas</b> de {mes}.
                            {dica.percentualAnterior !== null && ` Em ${anterior}, nesta altura do mês, eram ${dica.percentualAnterior}%.`}
                        </p>
                    </Cartao>
                );
            case "proporcaoReceitas":
                return (
                    <Cartao key={dica.tipo} icone="%" cor="bg-lima">
                        <p>
                            Você já recebeu <b className="font-extrabold">{dica.percentual}% do que lançou</b> em {mes}.
                            {dica.faltam > 0 && ` Faltam ${moeda(dica.faltam)}.`}
                        </p>
                    </Cartao>
                );
            case "maior":
                return (
                    <Cartao key={dica.tipo} icone="★" cor="bg-lima">
                        <p>
                            {despesa ? "Seu maior gasto" : "Sua maior receita"} do mês foi <b className="font-extrabold">{dica.descricao}</b>,{" "}
                            {moeda(dica.valor)} no dia {Number(dica.data.slice(8, 10))}.
                        </p>
                    </Cartao>
                );
        }
    }

    return (
        <div>
            <p className="mb-3 text-[12.5px] font-medium text-muted-foreground">O que o sistema percebeu olhando suas {plural}.</p>
            {erro ? (
                <p className="text-sm font-semibold">Não deu para carregar as dicas.</p>
            ) : !lista ? (
                <LoadingDots />
            ) : lista.length === 0 ? (
                <p className="text-sm font-semibold">Nenhuma dica para {mes} ainda.</p>
            ) : (
                <ul className="space-y-2">{lista.map(cartao)}</ul>
            )}
        </div>
    );
}
