"use client";

import { useId, useState, type ReactElement } from "react";
import { XIcon } from "lucide-react";
import { Popover as PopoverPrimitive } from "radix-ui";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { DicasTela } from "@/lib/hooks/lancamento/useDicas";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { DicasConteudo } from "./DicasConteudo";

type DicasPopoverProps = {
    tipo: TipoLancamento;
    dicas: DicasTela;
    /** O botão que abre a caixa: a pílula do cabeçalho do computador ou a do celular no tablet. */
    children: ReactElement;
};

export function DicasPopover({ tipo, dicas, children }: DicasPopoverProps) {
    const [aberto, setAberto] = useState(false);
    const idTitulo = useId();

    return (
        <Popover open={aberto} onOpenChange={setAberto}>
            <PopoverTrigger asChild>{children}</PopoverTrigger>
            <PopoverContent align="end" sideOffset={10} aria-labelledby={idTitulo} data-sem-zoom
                className="max-h-(--radix-popover-content-available-height) w-100 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-3xl border-0 bg-card p-4.5 shadow-[0_24px_60px_rgba(43,54,72,0.3),0_0_0_1px_var(--color-border)]">
                <div className="mb-0.5 flex items-center gap-2">
                    <h2 id={idTitulo} className="font-titulo text-[19px] font-extrabold tracking-[-0.02em]">Dicas do mês atual ({dicas.nomeDoMes})</h2>
                    <PopoverPrimitive.Close aria-label="Fechar dicas"
                        className="ml-auto grid size-8 shrink-0 cursor-pointer place-items-center rounded-full outline-none hover:bg-background focus-visible:ring-2 focus-visible:ring-ring">
                        <XIcon aria-hidden className="size-4" />
                    </PopoverPrimitive.Close>
                </div>
                <DicasConteudo tipo={tipo} dicas={dicas} onAcao={() => setAberto(false)} />
            </PopoverContent>
        </Popover>
    );
}
