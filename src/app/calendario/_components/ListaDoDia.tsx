"use client";

import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { moeda, plural } from "@/lib/utils/resumoUtils";
import { tituloDoDia, type ContaNaTela } from "../calendarioUtils";
import { LinhaConta } from "./LinhaConta";
import { CaixaCalendario } from "./VisualizacaoConta";

type ListaDoDiaProps = {
    data: string;
    tipo: TipoLancamento;
    contas: ContaNaTela[];
    hoje: string;
    onFechar(): void;
    onAbrir(conta: ContaNaTela): void;
    onBaixar(conta: ContaNaTela): void;
};

/** A caixa que abre no resumo de um dia cheio ("6 despesas"): as contas daquele tipo, e cada uma abre a sua caixa. */
export function ListaDoDia({ data, tipo, contas, hoje, onFechar, onAbrir, onBaixar }: ListaDoDiaProps) {
    const receita = tipo === "receita";
    const total = contas.reduce((soma, conta) => soma + conta.valor, 0);

    return (
        <CaixaCalendario selo={receita ? "Receitas" : "Despesas"} cor={receita ? "bg-lima" : "bg-coral"}
            titulo={tituloDoDia(data, hoje)} descricao={`${receita ? "Receitas" : "Despesas"} do dia`} onFechar={onFechar}>
            <p className="mt-1 mb-2.5 text-[13px] font-bold text-muted-foreground">
                {receita ? plural(contas.length, "receita", "receitas") : plural(contas.length, "despesa", "despesas")}
                {" · "}{receita ? "+" : "−"} {moeda(total)}
            </p>
            <ul>
                {contas.map((conta) => (
                    <LinhaConta key={conta.id} conta={conta} onAbrir={() => onAbrir(conta)} onBaixar={() => onBaixar(conta)} />
                ))}
            </ul>
        </CaixaCalendario>
    );
}
