import { ArrowDownRight, ArrowUpRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDateBR } from "@/lib/utils/dateUtils";
import { CORES, dinheiroDaConta, type ContaNaTela } from "../calendarioUtils";

type LinhaContaProps = {
    conta: ContaNaTela;
    /** Linha da visão Lista: ícone do tipo e o valor ao lado do botão. */
    larga?: boolean;
    onAbrir(): void;
    onBaixar(): void;
};

const selo = "flex h-7 items-center gap-1.25 rounded-full pr-2.5 pl-1.75 text-[11.5px] font-extrabold";

export function LinhaConta({ conta, larga = false, onAbrir, onBaixar }: LinhaContaProps) {
    const receita = conta.tipo === "receita";
    const Icone = receita ? ArrowUpRight : ArrowDownRight;

    return (
        <li className={cn("flex items-center gap-2.75 rounded-[10px] border-t-2 border-dashed border-divisoria hover:bg-background", larga ? "px-2 py-3.5" : "px-1.5 py-2.75",
            conta.pago && "text-foreground/55")}>
            <button type="button" onClick={onAbrir} className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.75 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
                {larga ? (
                    <span aria-hidden className={cn("grid size-9.5 shrink-0 place-items-center rounded-[13px]", receita ? "bg-lima" : "bg-coral", conta.pago && "opacity-45")}>
                        <Icone className="size-4.5" />
                    </span>
                ) : (
                    <span aria-hidden className={cn("size-2.5 shrink-0 rounded-full", CORES[conta.situacao].bolinha)} />
                )}
                <span className="min-w-0 flex-1">
                    <span title={conta.descricao} className={cn("block truncate font-bold", larga ? "text-[15px]" : "text-[13.5px]")}>{conta.descricao}</span>
                    <small title={`${conta.categoria} · ${formatDateBR(conta.data)}`}
                        className={cn("block truncate font-medium text-muted-foreground", larga ? "text-[12.5px]" : "text-[11.5px]")}>
                        {conta.categoria}
                        {/* Na paga, o selo ao lado já diz "Paga" ou "Recebida". */}
                        {!conta.pago && <>
                            {" · "}
                            {conta.emAtraso ? <b className="font-extrabold text-[#c2412d]">{conta.textoPrazo}</b> : conta.textoPrazo}
                        </>}
                    </small>
                </span>
            </button>
            <div className={cn("flex shrink-0", larga ? "items-center gap-3" : "flex-col items-end gap-1.25")}>
                <span className={cn("font-titulo font-extrabold whitespace-nowrap tabular-nums", larga ? "min-w-37.5 text-right text-[17px]" : "text-sm")}>
                    {dinheiroDaConta(conta)}
                </span>
                {conta.pago ? (
                    <span className={cn(selo, "bg-lima/40", larga && "min-w-23 justify-center")}>
                        <Check aria-hidden className="size-3.75" />
                        {receita ? "Recebida" : "Paga"}
                    </span>
                ) : (
                    <button type="button" onClick={onBaixar} aria-label={`${receita ? "Recebi" : "Paguei"} ${conta.descricao}`}
                        className={cn(selo, "cursor-pointer bg-lima text-[#3f6212] outline-none focus-visible:ring-2 focus-visible:ring-ring", larga && "min-w-23 justify-center")}>
                        <Check aria-hidden className="size-3.75" />
                        {receita ? "Recebi" : "Paguei"}
                    </button>
                )}
            </div>
        </li>
    );
}
