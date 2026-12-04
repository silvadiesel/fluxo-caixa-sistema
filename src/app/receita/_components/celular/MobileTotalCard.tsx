import type { Ref } from "react";
import type { ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import { moeda } from "@/lib/utils/resumoUtils";
import { LoadingDots } from "@/components/lancamento/lista/LoadingDots";

type MobileTotalCardProps = {
    umMes: boolean;
    dados?: ResumoLancamentos["periodo"];
    erro: boolean;
    ref?: Ref<HTMLElement>;
};

export function MobileTotalCard({ umMes, dados, erro, ref }: MobileTotalCardProps) {
    return (
        <section ref={ref} aria-labelledby="titulo-entradas" className="rounded-3xl border bg-card p-4">
            <h2 id="titulo-entradas" className="text-[11px] font-extrabold tracking-[0.07em] text-muted-foreground uppercase">
                {umMes ? "Entradas do mês" : "Entradas do período"}
            </h2>
            {erro ? <p className="mt-1 text-sm font-bold">Não foi possível carregar</p> : (
                <p className="mt-0.5 font-titulo text-[28px] font-extrabold tracking-[-0.03em] whitespace-nowrap tabular-nums">
                    {dados ? moeda(dados.total) : <LoadingDots />}
                </p>
            )}
            {dados && (
                <>
                    <div aria-hidden className="mt-2.5 flex h-2 overflow-hidden rounded-full bg-divisoria">
                        <span className="bg-lima-forte" style={{ flexGrow: dados.pago, flexBasis: 0 }} />
                        <span className="bg-lima" style={{ flexGrow: dados.pendente, flexBasis: 0 }} />
                    </div>
                    <div className="mt-1.5 flex flex-wrap justify-between gap-x-3 text-xs font-bold text-muted-foreground">
                        <span>Recebido {moeda(dados.pago)}</span>
                        <span className="ml-auto">A receber {moeda(dados.pendente)}</span>
                    </div>
                </>
            )}
        </section>
    );
}
