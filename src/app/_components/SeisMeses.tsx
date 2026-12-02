import type { ResumoTelaInicial } from "@/lib/types/resumo.types";
import { mesCurto, moeda } from "@/lib/utils/resumoUtils";

type Props = {
    meses: ResumoTelaInicial["seisMeses"] | undefined;
    erro: boolean;
};

export function SeisMeses({ meses, erro }: Props) {
    const maior = Math.max(0, ...(meses ?? []).flatMap((m) => [m.entradas, m.saidas]));
    const altura = (valor: number) => `${maior > 0 ? (valor / maior) * 100 : 0}%`;

    return (
        <section className="col-span-12 min-w-0 rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border xl:col-span-5">
            <h2 className="mb-2 font-titulo text-[17px] font-extrabold tracking-[-0.02em]">Últimos 6 meses</h2>
            {erro ? (
                <p className="text-[13.5px] font-semibold text-muted-foreground">Não foi possível carregar</p>
            ) : (
                <>
                    <div className="flex h-21.5 items-end gap-3.5">
                        {meses?.map((m) => (
                            <div
                                key={m.mes}
                                title={`${mesCurto(m.mes)}: entradas ${moeda(m.entradas)}, saídas ${moeda(m.saidas)}`}
                                className="flex h-full flex-1 items-end gap-1"
                            >
                                <i className="flex-1 rounded-t-md rounded-b-[2px] bg-lima-forte" style={{ height: altura(m.entradas) }} />
                                <i className="flex-1 rounded-t-md rounded-b-[2px] bg-coral-forte" style={{ height: altura(m.saidas) }} />
                            </div>
                        ))}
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
