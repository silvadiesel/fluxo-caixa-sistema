import { Folha, botaoFolhaCls } from "@/components/lancamento/Folha";
import { MobileEntryRow } from "@/components/lancamento/lista/celular/MobileEntryRow";
import { cn } from "@/lib/utils";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { moeda, plural } from "@/lib/utils/resumoUtils";
import { diaCurto, situacao, totaisDoDia } from "../../calendarioUtils";
import { dinheiroDaConta } from "../LinhaConta";

type FolhaDiaProps = {
    data: string;
    hoje: string;
    contas: ContaCalendario[];
    onOpenChange(aberta: boolean): void;
    onAbrirConta(conta: ContaCalendario): void;
    onBaixar(conta: ContaCalendario): void;
    onLancar(): void;
};

const total = "flex-1 rounded-[14px] px-3 py-2 text-[11.5px] font-bold text-[#55607a]";
const valorTotal = "block font-titulo text-[15px] font-extrabold text-foreground tabular-nums";

function linhaDaConta(conta: ContaCalendario, hoje: string) {
    const receita = conta.tipo === "receita";
    const s = situacao(conta, hoje);
    const emAtraso = s === "vencida" || s === "atrasada";
    return {
        circulo: {
            estado: emAtraso ? "atrasada" as const : "pendente" as const,
            classeAtrasada: receita ? "bg-atrasada" : "bg-vencida",
            classePendente: cn("border-2", receita ? "border-lima-forte" : "border-coral-forte"),
            rotulo: `${receita ? "Receber" : "Pagar"} ${conta.descricao}`,
        },
        detalhe: emAtraso ? `${conta.categoria} · ${receita ? "atrasada" : "vencida"}` : conta.categoria,
        classeDetalhe: emAtraso ? "text-[#c2412d]" : undefined,
    };
}

/** A folha que abre ao tocar num dia da Agenda. */
export function FolhaDia({ data, hoje, contas, onOpenChange, onAbrirConta, onBaixar, onLancar }: FolhaDiaProps) {
    const { aPagar, aReceber } = totaisDoDia(contas, hoje);

    return (
        <Folha open onOpenChange={onOpenChange} titulo={`${diaCurto(data, hoje)}${data === hoje ? " · hoje" : ""}`}
            sobretitulo={contas.length ? plural(contas.length, "conta", "contas") : "Dia livre"}>
            <div className="min-h-0 overflow-y-auto">
                {contas.length === 0 ? (
                    <p className="pt-1.5 pb-1 text-sm font-semibold text-muted-foreground">
                        Nenhuma conta a pagar ou a receber neste dia.
                    </p>
                ) : (
                    <>
                        <div className="mb-1.5 flex gap-2">
                            {aPagar > 0 && (
                                <p className={cn(total, "bg-coral")}><span>A pagar</span>{" "}<b className={valorTotal}>{moeda(aPagar)}</b></p>
                            )}
                            {aReceber > 0 && (
                                <p className={cn(total, "bg-lima")}><span>A receber</span>{" "}<b className={valorTotal}>{moeda(aReceber)}</b></p>
                            )}
                        </div>
                        <ul>
                            {contas.map((conta) => {
                                const { circulo, ...linha } = linhaDaConta(conta, hoje);
                                return (
                                    <MobileEntryRow key={`${conta.tipo}-${conta.id}`} {...linha}
                                        circulo={{ ...circulo, onBaixar: () => onBaixar(conta) }}
                                        titulo={conta.descricao} valor={dinheiroDaConta(conta)}
                                        onAbrir={() => onAbrirConta(conta)} />
                                );
                            })}
                        </ul>
                    </>
                )}
            </div>
            <div className="mt-3.5 flex shrink-0 gap-2.5">
                <button type="button" className={botaoFolhaCls} onClick={() => onOpenChange(false)}>Fechar</button>
                <button type="button" className={cn(botaoFolhaCls, "flex-[1.4] bg-primary text-primary-foreground")} onClick={onLancar}>
                    + Lançar neste dia
                </button>
            </div>
        </Folha>
    );
}
