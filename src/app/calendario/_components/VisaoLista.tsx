import type { ContaCalendario } from "@/lib/types/calendario.types";
import { diaDaSemana, tituloDoDia, totaisDoDia, valorCurto } from "../calendarioUtils";
import { LinhaConta } from "./LinhaConta";

type VisaoListaProps = {
    referencia: string;
    hoje: string;
    contasPorDia: Map<string, ContaCalendario[]>;
    onAbrirConta(conta: ContaCalendario): void;
    onBaixar(conta: ContaCalendario): void;
};

function totalDoDia(contas: ContaCalendario[], hoje: string) {
    const { aPagar, aReceber } = totaisDoDia(contas, hoje);
    return [aPagar > 0 && `− ${valorCurto(aPagar)}`, aReceber > 0 && `+ ${valorCurto(aReceber)}`].filter(Boolean).join(" · ");
}

/** As pendentes do mês da referência, agrupadas por dia; os dias da grade que são de outro mês ficam de fora. */
export function VisaoLista({ referencia, hoje, contasPorDia, onAbrirConta, onBaixar }: VisaoListaProps) {
    const mes = referencia.slice(0, 7);
    const dias = [...contasPorDia.keys()].filter((data) => data.startsWith(mes)).sort();

    if (dias.length === 0) {
        return <p className="px-2 py-6.5 text-sm font-semibold text-muted-foreground">Nada pendente neste mês.</p>;
    }

    return (
        <div>
            {dias.map((data) => {
                const contas = contasPorDia.get(data)!;
                return (
                    <section key={data} aria-label={tituloDoDia(data, hoje)}>
                        <div className="flex items-baseline justify-between gap-3 px-1.5 pt-3.5 pb-1">
                            <h3 className="font-titulo text-[15px] font-extrabold">
                                {tituloDoDia(data, "")}
                                <small className="ml-2 font-sans text-xs font-semibold text-muted-foreground">
                                    {diaDaSemana(data)}{data === hoje && " · hoje"}
                                </small>
                            </h3>
                            <b className="font-titulo text-[13px] font-extrabold whitespace-nowrap text-muted-foreground tabular-nums">
                                {totalDoDia(contas, hoje)}
                            </b>
                        </div>
                        <ul>
                            {contas.map((conta) => (
                                <LinhaConta key={`${conta.tipo}-${conta.id}`} conta={conta} hoje={hoje} larga
                                    onAbrir={() => onAbrirConta(conta)} onBaixar={() => onBaixar(conta)} />
                            ))}
                        </ul>
                    </section>
                );
            })}
        </div>
    );
}
