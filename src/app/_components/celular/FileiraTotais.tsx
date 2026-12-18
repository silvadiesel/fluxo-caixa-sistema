import { useId, type ReactNode } from "react";
import type { Pendentes } from "@/lib/types/resumo.types";
import { cn } from "@/lib/utils";
import { moedaInteira } from "@/lib/utils/resumoUtils";
import { Esqueleto } from "@/components/Esqueleto";
import { BarraPendentes } from "../BarraPendentes";
import { Selo, type SeloInfo } from "../Selo";

type Props = {
    aReceber: Pendentes | undefined;
    aPagar: Pendentes | undefined;
    /** `null` enquanto o resumo não chegou. */
    saldoPrevisto: number | null;
    negativo: boolean;
    selosReceber: SeloInfo[];
    selosPagar: SeloInfo[];
    barra: { aReceber: number; aPagar: number } | null;
    erro: boolean;
    carregando: boolean;
};

type CartaoProps = { rotulo: string; valor: string; negativo?: boolean; carregando: boolean; children: ReactNode };

function Cartao({ rotulo, valor, negativo, carregando, children }: CartaoProps) {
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
                className={cn("mt-1 mb-1.5 font-titulo font-extrabold tracking-[-0.02em] whitespace-nowrap tabular-nums", negativo && "text-[#c2412d]")}
                style={{ fontSize: `min(19px, calc(100cqi / ${valor.length * 0.6}))` }}
            >
                {carregando ? <Esqueleto /> : valor}
            </p>
            {children}
        </section>
    );
}

function Selos({ selos }: { selos: SeloInfo[] }) {
    if (selos.length === 0) return null;
    return (
        <p className="flex flex-wrap gap-1">
            {selos.map((selo) => <Selo key={selo.texto} {...selo} />)}
        </p>
    );
}

const textoMenor = "text-xs font-semibold text-muted-foreground";

export function FileiraTotais({ aReceber, aPagar, saldoPrevisto, negativo, selosReceber, selosPagar, barra, erro, carregando }: Props) {
    const falha = erro ? <p className={textoMenor}>Não foi possível carregar</p> : null;

    return (
        // Rola de lado até a borda da tela; no tablet os três cartões cabem e a fileira fica no lugar.
        <div className="-mx-3.5 flex snap-x snap-mandatory scroll-px-3.5 gap-2.5 overflow-x-auto px-3.5 py-px scrollbar-hide md:mx-0 md:px-0">
            <Cartao rotulo="A receber" valor={moedaInteira(aReceber?.valor)} carregando={carregando}>
                {falha ?? <Selos selos={selosReceber} />}
            </Cartao>
            <Cartao rotulo="A pagar" valor={moedaInteira(aPagar?.valor)} carregando={carregando}>
                {falha ?? <Selos selos={selosPagar} />}
            </Cartao>
            <Cartao rotulo="Saldo previsto" valor={saldoPrevisto === null ? "—" : moedaInteira(saldoPrevisto)}
                negativo={negativo} carregando={carregando}>
                {falha ?? (
                    <>
                        <p className={textoMenor}>com tudo pago e recebido</p>
                        {barra && <BarraPendentes {...barra} className="mt-2.5" />}
                    </>
                )}
            </Cartao>
        </div>
    );
}
