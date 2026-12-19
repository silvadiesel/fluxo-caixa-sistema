import { diaDaSemana, tituloDoDia, valorCurto, type ContaNaTela, type DiaCalendario } from "../calendarioUtils";
import { LinhaConta } from "./LinhaConta";

type VisaoListaProps = {
    hoje: string;
    /** Os dias do mês exibido que têm conta, em ordem. */
    dias: DiaCalendario[];
    onAbrirConta(conta: ContaNaTela): void;
    onBaixar(conta: ContaNaTela): void;
};

const totalDoDia = ({ aPagar, aReceber }: DiaCalendario["totais"]) =>
    [aPagar > 0 && `falta pagar ${valorCurto(aPagar)}`, aReceber > 0 && `falta receber ${valorCurto(aReceber)}`].filter(Boolean).join(" · ");

/** As contas do mês da referência, agrupadas por dia: as pendentes e, depois delas, as pagas, apagadas. */
export function VisaoLista({ hoje, dias, onAbrirConta, onBaixar }: VisaoListaProps) {
    if (dias.length === 0) {
        return <p className="px-2 py-6.5 text-sm font-semibold text-muted-foreground">Nenhuma conta neste mês.</p>;
    }

    return (
        <div>
            {dias.map(({ data, contas, totais }) => {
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
                                {totalDoDia(totais)}
                            </b>
                        </div>
                        <ul>
                            {contas.map((conta) => (
                                <LinhaConta key={`${conta.tipo}-${conta.id}`} conta={conta} larga
                                    onAbrir={() => onAbrirConta(conta)} onBaixar={() => onBaixar(conta)} />
                            ))}
                        </ul>
                    </section>
                );
            })}
        </div>
    );
}
