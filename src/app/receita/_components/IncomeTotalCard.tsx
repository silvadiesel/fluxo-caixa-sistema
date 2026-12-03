import type { ResumoReceitas } from "@/lib/types/receitaLista.types";
import { moeda, plural } from "@/lib/utils/resumoUtils";
import { LoadingDots } from "./LoadingDots";

type IncomeTotalCardProps = {
    umMes: boolean;
    dados?: ResumoReceitas["periodo"];
    erro: boolean;
};

export function IncomeTotalCard({ umMes, dados, erro }: IncomeTotalCardProps) {
    const [reais, centavos] = moeda(dados?.total).split(",");
    return (
        <section aria-labelledby="titulo-total-receitas" className="min-w-0 rounded-bloco bg-lima px-5.5 py-5 sm:col-span-2 xl:col-span-5">
            <h2 id="titulo-total-receitas" className="text-[11.5px] font-extrabold tracking-[0.07em] uppercase opacity-70">
                {umMes ? "Receitas do mês" : "Receitas do período"}
            </h2>
            <p className="mt-2.5 mb-3 font-titulo text-[clamp(1.875rem,6vw,2.75rem)] leading-none font-extrabold tracking-[-0.045em] whitespace-nowrap tabular-nums">
                {erro ? <span className="text-sm tracking-normal">Não foi possível carregar</span> : (
                    !dados ? <LoadingDots /> : (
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
                        {dados.recebido > 0 && <span className="rounded-full bg-primary/85" style={{ flexGrow: dados.recebido, flexBasis: 0 }} />}
                        {dados.aReceber > 0 && <span className="rounded-full bg-white/75" style={{ flexGrow: dados.aReceber, flexBasis: 0 }} />}
                    </div>
                    <div className="mt-1.75 flex flex-wrap justify-between gap-x-3 text-[12.5px] font-bold">
                        <div>
                            Já recebido
                            <p className="font-titulo text-[15px] font-extrabold whitespace-nowrap tabular-nums">{moeda(dados.recebido)}</p>
                        </div>
                        <div className="ml-auto text-right">
                            Ainda a receber
                            <p className="font-titulo text-[15px] font-extrabold whitespace-nowrap tabular-nums">{moeda(dados.aReceber)}</p>
                        </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-x-4.5 gap-y-1 border-t-2 border-dashed border-primary/14 pt-2.5 text-[12.5px] font-bold">
                        <span>{plural(dados.quantidade, "receita", "receitas")}</span>
                        <span>Média por receita <b className="font-titulo text-sm whitespace-nowrap tabular-nums">{moeda(dados.media)}</b></span>
                    </div>
                </>
            )}
        </section>
    );
}
