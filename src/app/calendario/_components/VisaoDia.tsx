import type { ContaCalendario } from "@/lib/types/calendario.types";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { diaDaSemana, tituloDoDia, totaisDoDia } from "../calendarioUtils";
import { LinhaConta } from "./LinhaConta";
import { BotoesNovo, TotaisDoDia } from "./PainelLateral";

type VisaoDiaProps = {
    referencia: string;
    hoje: string;
    contas: ContaCalendario[];
    onAbrirConta(conta: ContaCalendario): void;
    onBaixar(conta: ContaCalendario): void;
    onNovo(tipo: TipoLancamento): void;
};

export function VisaoDia({ referencia, hoje, contas, onAbrirConta, onBaixar, onNovo }: VisaoDiaProps) {
    const totais = totaisDoDia(contas, hoje);
    return (
        <>
            <div className="mb-1 flex items-baseline gap-2.5">
                <h3 className="font-titulo text-2xl font-extrabold tracking-[-0.02em]">{tituloDoDia(referencia, hoje)}</h3>
                <p className="text-[12.5px] font-semibold capitalize opacity-70">{diaDaSemana(referencia)}</p>
            </div>
            <TotaisDoDia aPagar={totais.aPagar} aReceber={totais.aReceber} className="max-w-105" />
            {contas.length > 0 ? (
                <ul>
                    {contas.map((conta) => (
                        <LinhaConta key={`${conta.tipo}-${conta.id}`} conta={conta} hoje={hoje} larga
                            onAbrir={() => onAbrirConta(conta)} onBaixar={() => onBaixar(conta)} />
                    ))}
                </ul>
            ) : (
                <p className="px-2 py-6.5 text-sm font-semibold text-muted-foreground">Nada pendente neste dia.</p>
            )}
            <BotoesNovo onNovo={onNovo} className="max-w-105" />
        </>
    );
}
