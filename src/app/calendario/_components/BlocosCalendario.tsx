import { cn } from "@/lib/utils";
import { LoadingDots } from "@/components/lancamento/lista/LoadingDots";
import type { CalendarioResposta } from "@/lib/types/calendario.types";
import { moeda, plural } from "@/lib/utils/resumoUtils";

type BlocosCalendarioProps = {
    totais: CalendarioResposta["totais"] | undefined;
    erro: boolean;
};

export function BlocosCalendario({ totais, erro }: BlocosCalendarioProps) {
    const receber = totais?.aReceberNoMes;
    const blocos = [
        { titulo: "Despesas vencidas", cor: "bg-coral", valor: totais?.vencidas.valor, texto: "Requer atenção imediata" },
        {
            titulo: "Próximas (7 dias)", cor: "bg-pendente", valor: totais?.proximas7Dias.valor,
            texto: totais && plural(totais.proximas7Dias.quantidade, "despesa", "despesas"),
        },
        { titulo: "Total de despesas do mês", cor: "bg-card ring-1 ring-border", valor: totais?.despesasDoMes.valor, texto: "Pendentes do mês atual" },
        {
            titulo: "A receber no mês", cor: "bg-lima", valor: receber?.valor,
            texto: receber && [
                plural(receber.quantidade, "receita pendente", "receitas pendentes"),
                receber.atrasadas > 0 && plural(receber.atrasadas, "atrasada", "atrasadas"),
            ].filter(Boolean).join(" · "),
        },
    ];

    return (
        <section aria-label="Totais" className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
            {blocos.map(({ titulo, cor, valor, texto }) => (
                <div key={titulo} className={cn("min-w-0 rounded-[22px] px-4.5 py-3.5", cor)}>
                    <h2 className="truncate text-[11.5px] font-extrabold tracking-[0.07em] uppercase opacity-70" title={titulo}>{titulo}</h2>
                    <p className="mt-1 font-titulo text-[21px] font-extrabold tracking-[-0.03em] whitespace-nowrap tabular-nums">
                        {valor !== undefined ? moeda(valor) : erro ? "—" : <LoadingDots />}
                    </p>
                    {/* O espaço fixo segura a altura do bloco enquanto carrega. */}
                    <p className="truncate text-[12.5px] font-semibold opacity-70" title={totais ? texto || undefined : undefined}>{totais ? texto : " "}</p>
                </div>
            ))}
        </section>
    );
}
