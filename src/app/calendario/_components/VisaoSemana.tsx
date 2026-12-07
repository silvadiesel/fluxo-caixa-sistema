import dayjs from "@/lib/config/dayjs.config";
import { cn } from "@/lib/utils";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { formatarValor } from "@/lib/utils/lancamento";
import { CORES, diaDaSemana, situacao, tituloDoDia, totaisDoDia, valorCurto } from "../calendarioUtils";

const DIAS_DA_SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

type VisaoSemanaProps = {
    referencia: string;
    hoje: string;
    contasPorDia: Map<string, ContaCalendario[]>;
    onSelecionarDia(data: string): void;
    onAbrirConta(conta: ContaCalendario): void;
};

export function VisaoSemana({ referencia, hoje, contasPorDia, onSelecionarDia, onAbrirConta }: VisaoSemanaProps) {
    const domingo = dayjs(referencia).day(0);
    const dias = Array.from({ length: 7 }, (_, i) => domingo.add(i, "day").format("YYYY-MM-DD"));

    return (
        <ul className="grid grid-cols-7 gap-2 xl:min-h-107.5 xl:flex-1">
            {dias.map((data, i) => {
                const contas = contasPorDia.get(data) ?? [];
                const totais = totaisDoDia(contas, hoje);
                return (
                    <li key={data} className={cn("flex h-107.5 min-w-0 flex-col xl:h-auto gap-1.5 rounded-2xl bg-background p-1.5 2xl:p-2.5",
                        data === referencia && "ring-[2.5px] ring-foreground ring-inset")}>
                        <button type="button" onClick={() => onSelecionarDia(data)}
                            aria-label={`${diaDaSemana(data)}, ${tituloDoDia(data, "")}`}
                            className="cursor-pointer text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
                            <span className="block text-[11px] font-extrabold tracking-[0.07em] text-muted-foreground uppercase">
                                {DIAS_DA_SEMANA[i]}
                            </span>
                            <span className={cn("mb-1 inline-block font-titulo text-xl font-extrabold tabular-nums",
                                data === hoje && "rounded-full bg-foreground px-2 text-white")}>
                                {dayjs(data).date()}
                            </span>
                        </button>
                        {/* As contas rolam dentro da coluna; o rodapé fica no lugar. */}
                        <div className="-mr-1 flex min-h-0 flex-1 flex-col gap-1.5 overflow-auto pr-1">
                            {contas.map((conta) => {
                                const s = situacao(conta, hoje);
                                return (
                                    <button key={`${conta.tipo}-${conta.id}`} type="button" onClick={() => onAbrirConta(conta)}
                                        className={cn("@container cursor-pointer rounded-[11px] px-1.5 py-1.75 2xl:px-2.25 text-left text-xs leading-tight font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                            CORES[s].etiqueta)}>
                                        <span title={conta.descricao} className="block truncate">{conta.descricao}</span>
                                        {/* A fonte acompanha a largura da etiqueta para o valor nunca ser cortado nas colunas estreitas. */}
                                        <b className="mt-px block font-titulo text-[clamp(10px,17cqi,13px)] font-extrabold whitespace-nowrap tabular-nums">
                                            {conta.tipo === "receita" ? "+" : "−"} {formatarValor(conta.valor)}
                                        </b>
                                        {(s === "vencida" || s === "atrasada") && (
                                            <small className="block text-[10.5px] font-extrabold opacity-75">{s}</small>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                        <div className="flex flex-col gap-px border-t-2 border-dashed border-[#cfd7e2] pt-1.75 text-[10.5px] font-bold text-muted-foreground">
                            <span><span>a pagar</span> <b className="font-titulo text-xs font-extrabold text-foreground tabular-nums">{valorCurto(totais.aPagar)}</b></span>
                            <span><span>a receber</span> <b className="font-titulo text-xs font-extrabold text-foreground tabular-nums">{valorCurto(totais.aReceber)}</b></span>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
