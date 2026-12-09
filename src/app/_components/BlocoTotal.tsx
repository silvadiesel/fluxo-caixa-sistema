import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Esqueleto } from "@/components/Esqueleto";
import { Selo, type SeloInfo } from "./Selo";

type Props = {
    rotulo: string;
    valor: string;
    texto: string;
    selos?: SeloInfo[];
    negativo?: boolean;
    carregando: boolean;
    children?: ReactNode;
};

export function BlocoTotal({ rotulo, valor, texto, selos = [], negativo, carregando, children }: Props) {
    const id = useId();

    return (
        <section
            aria-labelledby={id}
            className={cn("@container col-span-6 min-w-0 rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border xl:col-span-3", carregando && "min-h-44.25")}
        >
            <h2 id={id} className="text-[11.5px] font-extrabold tracking-[.07em] uppercase opacity-70">
                {rotulo}
            </h2>
            {/* O valor nunca corta: com milhões num cartão estreito, a fonte encolhe até caber. */}
            <p
                className={cn("mt-2.5 mb-2 font-titulo leading-tight font-extrabold tracking-[-0.03em] whitespace-nowrap tabular-nums", negativo && "text-[#c2412d]")}
                style={{ fontSize: `min(30px, calc(100cqi / ${valor.length * 0.6}))` }}
            >
                {carregando ? <Esqueleto /> : valor}
            </p>
            {selos.length > 0 && (
                <p className="flex flex-wrap gap-1.5">
                    {selos.map((selo) => <Selo key={selo.texto} {...selo} />)}
                </p>
            )}
            {texto && <p className="text-[12.5px] font-semibold opacity-68">{texto}</p>}
            {children}
        </section>
    );
}
