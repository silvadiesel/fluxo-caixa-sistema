import type { ResumoTelaInicial } from "@/lib/types/resumo.types";
import { centavos, mesCurto, moeda, nomeDoMes } from "@/lib/utils/resumoUtils";
import { cn } from "@/lib/utils";
import { EsqueletoForma } from "@/components/Esqueleto";

type Props = {
    meses: ResumoTelaInicial["seisMeses"] | undefined;
    erro: boolean;
    carregando: boolean;
};

export function SeisMeses({ meses, erro, carregando }: Props) {
    const maior = Math.max(0, ...(meses ?? []).flatMap((m) => [m.entradas, m.saidas]));
    const altura = (valor: number) => `${maior > 0 ? (valor / maior) * 100 : 0}%`;

    return (
        <section className={cn("col-span-12 min-w-0 rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border xl:col-span-5", carregando && "min-h-45.25")}>
            <h2 className="mb-2 font-titulo text-[17px] font-extrabold tracking-[-0.02em]">Últimos 6 meses</h2>
            {erro ? (
                <p className="text-[13.5px] font-semibold text-muted-foreground">Não foi possível carregar</p>
            ) : carregando ? (
                <div role="status">
                    <span className="sr-only">Carregando</span>
                    <div className="flex h-21.5 items-end gap-3.5">
                        {[55, 80, 40, 70, 95, 60].map((altura, i) => (
                            <span key={i} className="flex h-full flex-1 items-end gap-1 px-0.75">
                                <EsqueletoForma className="flex-1 rounded-t-md rounded-b-[2px]" style={{ height: `${altura}%` }} />
                                <EsqueletoForma className="flex-1 rounded-t-md rounded-b-[2px]" style={{ height: `${altura * 0.7}%` }} />
                            </span>
                        ))}
                    </div>
                    <div className="mt-1.25 flex gap-3.5">
                        {Array.from({ length: 6 }, (_, i) => <EsqueletoForma key={i} className="mx-auto h-3 w-7" />)}
                    </div>
                </div>
            ) : (
                <>
                    <div className="flex h-21.5 items-end gap-3.5">
                        {meses?.map((m, i) => {
                            const saldo = centavos(m.entradas - m.saidas);
                            return (
                                <div
                                    key={m.mes}
                                    role="img"
                                    tabIndex={0}
                                    aria-label={`${nomeDoMes(m.mes)}: entradas ${moeda(m.entradas)}, saídas ${moeda(m.saidas)}, saldo ${moeda(saldo)}`}
                                    className="group relative flex h-full flex-1 cursor-pointer items-end gap-1 rounded-[10px] px-0.75 outline-none hover:bg-background focus-visible:bg-background focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <i className="flex-1 rounded-t-md rounded-b-[2px] bg-lima-forte" style={{ height: altura(m.entradas) }} />
                                    <i className="flex-1 rounded-t-md rounded-b-[2px] bg-coral-forte" style={{ height: altura(m.saidas) }} />
                                    {/* Os dois últimos meses alinham à direita para o tooltip não sair do bloco. */}
                                    <div
                                        role="tooltip"
                                        className={`absolute bottom-[calc(100%-26px)] z-10 hidden w-53.5 flex-col gap-1.25 rounded-[14px] bg-card px-3.25 py-2.75 shadow-[0_12px_30px_rgba(43,54,72,.25)] ring-1 ring-border group-hover:flex group-focus-visible:flex ${i > 3 ? "right-0" : "left-1/2 -translate-x-1/2"}`}
                                    >
                                        <b className="font-titulo text-[13px] font-extrabold capitalize">{nomeDoMes(m.mes)}</b>
                                        <LinhaTooltip cor="bg-lima-forte" rotulo="Entradas" valor={m.entradas} />
                                        <LinhaTooltip cor="bg-coral-forte" rotulo="Saídas" valor={m.saidas} />
                                        <LinhaTooltip rotulo="Saldo" valor={saldo} separada />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <div className="mt-1.25 flex gap-3.5 text-[11px] font-bold opacity-60">
                        {meses?.map((m) => (
                            <span key={m.mes} className="flex-1 text-center">
                                {mesCurto(m.mes)}
                            </span>
                        ))}
                    </div>
                </>
            )}
        </section>
    );
}

type LinhaTooltipProps = { rotulo: string; valor: number; cor?: string; separada?: boolean };

function LinhaTooltip({ rotulo, valor, cor, separada }: LinhaTooltipProps) {
    return (
        <span
            className={`flex items-center gap-1.5 text-xs font-semibold text-[#55607a] ${separada ? "mt-px border-t-2 border-dashed border-divisoria pt-1.5" : ""}`}
        >
            {cor && <i className={`size-2.25 flex-none rounded-[3px] ${cor}`} />}
            {rotulo}
            <em className="ml-auto font-titulo text-[12.5px] font-extrabold whitespace-nowrap text-foreground not-italic tabular-nums">
                {moeda(valor)}
            </em>
        </span>
    );
}
