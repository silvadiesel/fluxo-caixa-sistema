import { Folha, botaoFolhaCls } from "@/components/lancamento/Folha";
import { LoadingDots } from "@/components/lancamento/lista/LoadingDots";
import { cn } from "@/lib/utils";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import { moeda } from "@/lib/utils/resumoUtils";
import { diaCurto } from "../../calendarioUtils";

type FolhaAtrasadasProps = {
    contas: ContaCalendario[];
    estado: "pronto" | "carregando" | "erro";
    temMais: boolean;
    hoje: string;
    onOpenChange(aberta: boolean): void;
    onBaixar(conta: ContaCalendario): void;
    verMais(): void;
    tentarDeNovo(): void;
};

/** "Em atraso": despesas vencidas e receitas atrasadas de qualquer mês, cada uma com a baixa. */
export function FolhaAtrasadas({ contas, estado, temMais, hoje, onOpenChange, onBaixar, verMais, tentarDeNovo }: FolhaAtrasadasProps) {
    return (
        <Folha open onOpenChange={onOpenChange} titulo="Em atraso">
            <div aria-busy={estado === "carregando"} className="min-h-0 overflow-y-auto">
                <ul>
                    {contas.map((conta) => {
                        const receita = conta.tipo === "receita";
                        const detalhe = `${conta.categoria} · ${diaCurto(conta.data, hoje)}`;
                        return (
                            <li key={`${conta.tipo}-${conta.id}`} className="mb-3.5">
                                <div className="mb-2 flex items-center gap-3 rounded-[20px] bg-background p-3.5">
                                    <span aria-hidden className={cn("size-7.5 shrink-0 rounded-full", receita ? "bg-atrasada" : "bg-vencida")} />
                                    <div className="min-w-0 flex-1">
                                        <p title={conta.descricao} className="truncate text-[15.5px] font-bold">{conta.descricao}</p>
                                        <p title={detalhe} className="truncate text-[12.5px] font-semibold text-muted-foreground">{detalhe}</p>
                                    </div>
                                    <span className="shrink-0 font-titulo text-[17px] font-extrabold whitespace-nowrap tabular-nums">{moeda(conta.valor)}</span>
                                </div>
                                <button type="button" onClick={() => onBaixar(conta)} aria-label={`${receita ? "Recebi" : "Paguei"} ${conta.descricao}`}
                                    className={cn(botaoFolhaCls, "block w-full bg-primary text-primary-foreground")}>
                                    {receita ? "Recebi" : "Paguei"}
                                </button>
                            </li>
                        );
                    })}
                </ul>
                {estado === "erro" ? (
                    <div className="grid place-items-center gap-3 py-5 text-sm font-semibold text-muted-foreground">
                        <p>Não foi possível carregar</p>
                        <button type="button" onClick={tentarDeNovo} className={cn(botaoFolhaCls, "w-full")}>Tentar de novo</button>
                    </div>
                ) : estado === "carregando" ? (
                    <div className="grid min-h-15 place-items-center text-muted-foreground"><LoadingDots /></div>
                ) : temMais && (
                    <button type="button" onClick={verMais} className={cn(botaoFolhaCls, "mb-1 block w-full")}>Ver mais</button>
                )}
            </div>
            <div className="mt-1 flex shrink-0">
                <button type="button" className={botaoFolhaCls} onClick={() => onOpenChange(false)}>Fechar</button>
            </div>
        </Folha>
    );
}
