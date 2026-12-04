import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type EntryRowProps = {
    icone: ReactNode;
    iconeClassName: string;
    titulo: string;
    tituloCompleto: string;
    selos: ReactNode;
    observacao?: string | null;
    status: ReactNode;
    valor: string;
    acoes: ReactNode;
};

export function EntryRow({
    icone, iconeClassName, titulo, tituloCompleto, selos, observacao, status, valor, acoes,
}: EntryRowProps) {
    const observacaoLimpa = observacao?.trim();

    return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3.25 sm:flex-nowrap">
            <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", iconeClassName)}>
                {icone}
            </span>
            <div className="min-w-0 basis-[calc(100%-3rem)] sm:flex-1">
                <div className="flex min-w-0 items-center gap-1.5">
                    <p title={tituloCompleto} className="min-w-0 truncate text-[14.5px] font-bold">
                        {titulo}
                    </p>
                    {selos}
                </div>
                {observacaoLimpa && <p title={observacao ?? undefined} className="max-w-200 truncate text-xs font-medium text-muted-foreground">Observação: {observacaoLimpa}</p>}
            </div>
            {status}
            <span className="ml-auto shrink-0 text-right font-titulo text-[15.5px] font-extrabold whitespace-nowrap tabular-nums sm:ml-0 sm:min-w-29.5">
                {valor}
            </span>
            <div className="ml-auto flex shrink-0 justify-end gap-1.25 sm:ml-0 sm:w-40">
                {acoes}
            </div>
        </div>
    );
}
