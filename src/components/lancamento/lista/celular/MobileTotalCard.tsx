import { useId, type ReactNode, type Ref } from "react";
import type { ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import { moeda } from "@/lib/utils/resumoUtils";
import { LoadingDots } from "@/components/lancamento/lista/LoadingDots";
import { cn } from "@/lib/utils";

type MobileTotalCardProps = {
    className?: string;
    titulo: string;
    dados?: Pick<ResumoLancamentos["periodo"], "total" | "pago" | "pendente">;
    rotulos: { pago: string; pendente: string };
    classesBarra: { pago: string; pendente: string };
    erro: boolean;
    ref?: Ref<HTMLElement>;
    children?: ReactNode;
};

export function MobileTotalCard({ className, titulo, dados, rotulos, classesBarra, erro, ref, children }: MobileTotalCardProps) {
    const tituloId = useId();

    return (
        <section ref={ref} aria-labelledby={tituloId} className={cn("rounded-3xl border bg-card p-4", className)}>
            <h2 id={tituloId} className="text-[11px] font-extrabold tracking-[0.07em] text-muted-foreground uppercase">
                {titulo}
            </h2>
            {erro ? <p className="mt-1 text-sm font-bold">Não foi possível carregar</p> : (
                <p className="mt-0.5 font-titulo text-[28px] font-extrabold tracking-[-0.03em] whitespace-nowrap tabular-nums">
                    {dados ? moeda(dados.total) : <LoadingDots />}
                </p>
            )}
            {dados && (
                <>
                    <div aria-hidden className="mt-2.5 flex h-2 overflow-hidden rounded-full bg-divisoria">
                        <span className={classesBarra.pago} style={{ flexGrow: dados.pago, flexBasis: 0 }} />
                        <span className={classesBarra.pendente} style={{ flexGrow: dados.pendente, flexBasis: 0 }} />
                    </div>
                    <div className="mt-1.5 flex flex-wrap justify-between gap-x-3 text-xs font-bold text-muted-foreground">
                        <span>{rotulos.pago} {moeda(dados.pago)}</span>
                        <span className="ml-auto">{rotulos.pendente} {moeda(dados.pendente)}</span>
                    </div>
                </>
            )}
            {children}
        </section>
    );
}
