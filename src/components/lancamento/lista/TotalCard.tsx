import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { moeda } from "@/lib/utils/resumoUtils";
import { Esqueleto, EsqueletoForma } from "@/components/Esqueleto";

type TotalCardProps = {
    className: string;
    titulo: string;
    dados?: { total: number; pago: number; pendente: number };
    rotulos: [string, string];
    classesBarra: [string, string];
    children?: ReactNode;
    erro: boolean;
};

export function TotalCard({ className, titulo, dados, rotulos, classesBarra, erro, children }: TotalCardProps) {
    const tituloId = useId();
    const [reais, centavos] = moeda(dados?.total).split(",");
    return (
        <section aria-labelledby={tituloId} className={cn("min-w-0 rounded-bloco px-5.5 py-5 sm:col-span-2 xl:col-span-5", className)}>
            <h2 id={tituloId} className="text-[11.5px] font-extrabold tracking-[0.07em] uppercase opacity-70">
                {titulo}
            </h2>
            <p className="mt-2.5 mb-3 font-titulo text-[clamp(1.875rem,6vw,2.75rem)] leading-none font-extrabold tracking-[-0.045em] whitespace-nowrap tabular-nums">
                {erro ? <span className="text-sm tracking-normal">Não foi possível carregar</span> : (
                    !dados ? <Esqueleto className="w-[5em]" /> : (
                        <>
                            <span className="text-[0.45em] tracking-[-0.02em]">R$</span>{" "}{reais.slice(3)}
                            <span className="text-[0.45em] tracking-[-0.02em]">,{centavos}</span>
                        </>
                    )
                )}
            </p>
            {dados && (
                <>
                    <div aria-hidden className="flex h-3 gap-0.75 overflow-hidden rounded-full bg-white/40">
                        {dados.pago > 0 && <span className={cn("rounded-full", classesBarra[0])} style={{ flexGrow: dados.pago, flexBasis: 0 }} />}
                        {dados.pendente > 0 && <span className={cn("rounded-full", classesBarra[1])} style={{ flexGrow: dados.pendente, flexBasis: 0 }} />}
                    </div>
                    <div className="mt-1.75 flex flex-wrap justify-between gap-x-3 text-[12.5px] font-bold">
                        <div>
                            {rotulos[0]}
                            <p className="font-titulo text-[15px] font-extrabold whitespace-nowrap tabular-nums">{moeda(dados.pago)}</p>
                        </div>
                        <div className="ml-auto text-right">
                            {rotulos[1]}
                            <p className="font-titulo text-[15px] font-extrabold whitespace-nowrap tabular-nums">{moeda(dados.pendente)}</p>
                        </div>
                    </div>
                    {children}
                </>
            )}
            {!dados && !erro && (
                <>
                    <EsqueletoForma className="h-3 rounded-full" />
                    <div aria-hidden className="mt-1.75 flex justify-between">
                        {[0, 1].map((lado) => (
                            <span key={lado} className="flex flex-col gap-1.5">
                                <EsqueletoForma className="h-3 w-16" />
                                <EsqueletoForma className="h-4 w-28" />
                            </span>
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}
