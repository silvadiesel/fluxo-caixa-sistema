import { useId } from "react";
import { cn } from "@/lib/utils";
import { LoadingDots } from "@/components/lancamento/lista/LoadingDots";

type Props = {
    rotulo: string;
    valor: string;
    texto: string;
    carregando: boolean;
};

export function BlocoTotal({ rotulo, valor, texto, carregando }: Props) {
    const id = useId();

    return (
        <section
            aria-labelledby={id}
            className={cn("col-span-6 min-w-0 rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border xl:col-span-3", carregando && "min-h-40.75")}
        >
            <h2 id={id} className="text-[11.5px] font-extrabold tracking-[.07em] uppercase opacity-70">
                {rotulo}
            </h2>
            <p className="mt-2 mb-0.5 font-titulo text-2xl font-extrabold tracking-[-0.03em] whitespace-nowrap tabular-nums">
                {carregando ? <LoadingDots /> : valor}
            </p>
            <p className="text-[12.5px] font-semibold opacity-68">{texto}</p>
        </section>
    );
}
