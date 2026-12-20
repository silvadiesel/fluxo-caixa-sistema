"use client";

import type { ReactNode } from "react";
import { Info, Trash2 } from "lucide-react";
import { ConfirmModal } from "@/components/ConfirmModal";
import { avisoExclusaoPermanente, useConfirmacaoExclusao } from "@/components/lancamento/DeleteEntryModal";
import { Folha, botaoFolhaCls } from "@/components/lancamento/Folha";
import type { Investimento, ValorAnotado } from "@/lib/types/investimento.types";
import { cn } from "@/lib/utils";
import { formatDateBR } from "@/lib/utils/dateUtils";
import { moeda } from "@/lib/utils/resumoUtils";
import { tipoInvestimento } from "./tiposInvestimento";

type Base = { larga: boolean; onFechar(): void; onExcluir(): Promise<boolean> };

type ConfirmacaoProps = Base & {
    titulo: string;
    investimento: Investimento;
    detalhe: string;
    valor: number;
    nota: ReactNode;
};

/** O modal de exclusão do sistema (ou a folha, no celular) com o quadrado azul do Guardado. */
function Confirmacao({ larga, onFechar, onExcluir, titulo, investimento, detalhe, valor, nota }: ConfirmacaoProps) {
    const { ocupado, mudarAberto, confirmar } = useConfirmacaoExclusao(onExcluir, (v) => { if (!v) onFechar(); });
    const { Icone } = tipoInvestimento(investimento.tipo);

    const conteudo = (
        <>
            <div className="flex items-center gap-3 rounded-[18px] bg-background px-4 py-3.5">
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-[13px] bg-guardado text-primary">
                    <Icone className="size-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                    <p title={investimento.nome} className="truncate text-[15px] font-extrabold">{investimento.nome}</p>
                    <p className="text-[12.5px] font-semibold text-muted-foreground">{detalhe}</p>
                </div>
                <span className="shrink-0 font-titulo text-[15px] font-extrabold whitespace-nowrap tabular-nums">{moeda(valor)}</span>
            </div>
            <p className="mt-3 flex items-start gap-2 text-[13px] leading-[1.45] font-semibold text-[#55607a]">
                <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>{nota}</span>
            </p>
        </>
    );

    if (larga) {
        return (
            <ConfirmModal open onOpenChange={mudarAberto} titulo={titulo} subtitulo={avisoExclusaoPermanente} variante="perigo" ocupado={ocupado}
                textoConfirmar={<><Trash2 aria-hidden className="size-4" /> Excluir</>} onConfirmar={confirmar}>
                {conteudo}
            </ConfirmModal>
        );
    }

    const botao = cn(botaoFolhaCls, "disabled:cursor-default disabled:opacity-50");
    return (
        <Folha open onOpenChange={mudarAberto} titulo={titulo}>
            <p className="-mt-1.5 mb-3 text-[13.5px] font-semibold text-muted-foreground">{avisoExclusaoPermanente}</p>
            {conteudo}
            <div className="mt-3.5 flex gap-2.5">
                <button type="button" className={botao} disabled={ocupado} onClick={() => mudarAberto(false)}>Cancelar</button>
                <button type="button" className={cn(botao, "flex items-center justify-center gap-1.75 bg-destructive text-destructive-foreground")}
                    disabled={ocupado} onClick={confirmar}>
                    <Trash2 aria-hidden className="size-4.5" /> Excluir
                </button>
            </div>
        </Folha>
    );
}

type ExclusaoInvestimento = { investimento: Investimento; atual: ValorAnotado | null; quantidade: number; totalDepois: number };

export function ExcluirInvestimentoModal({ exclusao, ...base }: Base & { exclusao: ExclusaoInvestimento | null }) {
    if (!exclusao) return null;
    const { investimento, atual, quantidade, totalDepois } = exclusao;
    const valores = quantidade === 1 ? "O valor anotado dele também é apagado." : `Os ${quantidade} valores anotados dele também são apagados.`;
    return (
        <Confirmacao {...base} titulo="Excluir investimento?" investimento={investimento} valor={atual?.valor ?? 0}
            detalhe={`${tipoInvestimento(investimento.tipo).nome}${atual ? ` · atualizado ${formatDateBR(atual.data)}` : ""}`}
            nota={`${valores} O total guardado passa a ser ${moeda(totalDepois)}. Receitas, despesas e relatórios não mudam.`} />
    );
}

type ExclusaoValor = { investimento: Investimento; valor: ValorAnotado; passaA: ValorAnotado | null };

export function ExcluirValorModal({ exclusao, ...base }: Base & { exclusao: ExclusaoValor | null }) {
    if (!exclusao) return null;
    const { investimento, valor, passaA } = exclusao;
    return (
        <Confirmacao {...base} titulo="Excluir valor anotado?" investimento={investimento} valor={valor.valor}
            detalhe={`valor anotado em ${formatDateBR(valor.data)}`}
            nota={passaA
                ? `É o valor mais recente: este investimento volta a mostrar ${moeda(passaA.valor)}, de ${formatDateBR(passaA.data)}.`
                : "O valor atual não muda. Receitas, despesas e relatórios também não."} />
    );
}
