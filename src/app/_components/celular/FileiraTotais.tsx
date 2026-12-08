import { useId, type ReactNode } from "react";
import type { Pendentes } from "@/lib/types/resumo.types";
import { moedaInteira, plural } from "@/lib/utils/resumoUtils";
import { LoadingDots } from "@/components/lancamento/lista/LoadingDots";

type Props = {
    aReceber: Pendentes | undefined;
    aPagar: Pendentes | undefined;
    /** `null` enquanto o resumo não chegou. */
    saldoPrevisto: number | null;
    erro: boolean;
    carregando: boolean;
};

function Cartao({ rotulo, valor, carregando, children }: { rotulo: string; valor: string; carregando: boolean; children: ReactNode }) {
    const id = useId();
    return (
        <section
            aria-labelledby={id}
            className="@container w-39.5 shrink-0 snap-start md:flex-1 rounded-[20px] bg-card px-3.5 py-3.25 ring-1 ring-border"
        >
            <h2 id={id} className="text-[11px] font-extrabold tracking-[.07em] text-[#55607a] uppercase">
                {rotulo}
            </h2>
            {/* O valor nunca corta: com milhões, a fonte encolhe até caber no cartão. */}
            <p
                className="mt-1 mb-0.5 font-titulo font-extrabold tracking-[-0.02em] whitespace-nowrap tabular-nums"
                style={{ fontSize: `min(19px, calc(100cqi / ${valor.length * 0.6}))` }}
            >
                {carregando ? <LoadingDots /> : valor}
            </p>
            <p className="text-xs font-semibold text-muted-foreground">{children}</p>
        </section>
    );
}

export function FileiraTotais({ aReceber, aPagar, saldoPrevisto, erro, carregando }: Props) {
    const falha = erro ? "Não foi possível carregar" : null;

    return (
        // Rola de lado até a borda da tela; no tablet os três cartões cabem e a fileira fica no lugar.
        <div className="-mx-3.5 flex snap-x snap-mandatory scroll-px-3.5 gap-2.5 overflow-x-auto px-3.5 py-px scrollbar-hide md:mx-0 md:px-0">
            <Cartao rotulo="A receber" valor={moedaInteira(aReceber?.valor)} carregando={carregando}>
                {falha ?? (aReceber && plural(aReceber.quantidade, "pendente", "pendentes"))}
            </Cartao>
            <Cartao rotulo="A pagar" valor={moedaInteira(aPagar?.valor)} carregando={carregando}>
                {falha ??
                    (aPagar && (
                        <>
                            {plural(aPagar.quantidade, "pendente", "pendentes")}
                            {aPagar.emAtraso > 0 && (
                                <>
                                    {" · "}
                                    <span className="text-[#c2412d]">
                                        {plural(aPagar.emAtraso, "vencida", "vencidas")}
                                    </span>
                                </>
                            )}
                        </>
                    ))}
            </Cartao>
            <Cartao rotulo="Saldo previsto" valor={saldoPrevisto === null ? "—" : moedaInteira(saldoPrevisto)} carregando={carregando}>
                {falha ?? "com tudo pago e recebido"}
            </Cartao>
        </div>
    );
}
