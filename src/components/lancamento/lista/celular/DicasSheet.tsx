"use client";

import { Folha, botaoFolhaCls } from "@/components/lancamento/Folha";
import type { DicasTela } from "@/lib/hooks/lancamento/useDicas";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { DicasConteudo } from "../DicasConteudo";

type DicasSheetProps = {
    open: boolean;
    onOpenChange(v: boolean): void;
    tipo: TipoLancamento;
    dicas: DicasTela;
};

export function DicasSheet({ open, onOpenChange, tipo, dicas }: DicasSheetProps) {
    return (
        <Folha open={open} onOpenChange={onOpenChange} titulo={`Dicas do mês atual (${dicas.nomeDoMes})`}>
            <div className="-mx-1 min-h-0 overflow-y-auto px-1">
                <DicasConteudo tipo={tipo} dicas={dicas} onAcao={() => onOpenChange(false)} />
            </div>
            <button type="button" className={`${botaoFolhaCls} mt-3.5 w-full`} onClick={() => onOpenChange(false)}>Fechar</button>
        </Folha>
    );
}
