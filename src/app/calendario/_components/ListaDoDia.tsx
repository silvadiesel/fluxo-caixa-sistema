"use client";

import { moeda, plural } from "@/lib/utils/resumoUtils";
import { tituloDoDia, type ContaNaTela, type TipoDaLista } from "../calendarioUtils";
import { LinhaConta } from "./LinhaConta";
import { CaixaCalendario } from "./VisualizacaoConta";

type ListaDoDiaProps = {
    data: string;
    tipo: TipoDaLista;
    contas: ContaNaTela[];
    total: number;
    hoje: string;
    onFechar(): void;
    onAbrir(conta: ContaNaTela): void;
    onBaixar(conta: ContaNaTela): void;
};

const GRUPOS: Record<TipoDaLista, { nome: string; singular: string; plural: string; cor: string; entrada: boolean }> = {
    despesa: { nome: "Despesas", singular: "despesa", plural: "despesas", cor: "bg-coral", entrada: false },
    receita: { nome: "Receitas", singular: "receita", plural: "receitas", cor: "bg-lima", entrada: true },
    pagas: { nome: "Pagas", singular: "paga", plural: "pagas", cor: "bg-coral/40", entrada: false },
    recebidas: { nome: "Recebidas", singular: "recebida", plural: "recebidas", cor: "bg-lima/40", entrada: true },
};

/**
 * A caixa que abre no resumo de um dia cheio ("6 despesas", "3 pagas"): as contas daquele grupo, e cada uma abre a
 * sua caixa.
 */
export function ListaDoDia({ data, tipo, contas, total, hoje, onFechar, onAbrir, onBaixar }: ListaDoDiaProps) {
    const { nome, singular, plural: varias, cor, entrada } = GRUPOS[tipo];
    const resumo = `${plural(contas.length, singular, varias)} · ${entrada ? "+" : "−"} ${moeda(total)}`;

    return (
        <CaixaCalendario selo={nome} cor={cor}
            titulo={tituloDoDia(data, hoje)} descricao={`${nome} do dia`} onFechar={onFechar}>
            <p className="mt-1 mb-2.5 text-[13px] font-bold text-muted-foreground">{resumo}</p>
            <ul>
                {contas.map((conta) => (
                    <LinhaConta key={`${conta.tipo}-${conta.id}`} conta={conta} onAbrir={() => onAbrir(conta)} onBaixar={() => onBaixar(conta)} />
                ))}
            </ul>
        </CaixaCalendario>
    );
}
