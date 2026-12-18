import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

type MobileEntryRowProps = {
    circulo: {
        estado: "pendente" | "pago" | "atrasada" | "cancelado";
        classeAtrasada: string;
        /** Contorno do círculo pendente; sem ele, cinza. */
        classePendente?: string;
        className?: string;
        rotulo: string;
        onBaixar?(): void;
    };
    titulo: string;
    observacao?: string | null;
    detalhe: string;
    classeDetalhe?: string;
    valor: string;
    /** Conta já baixada mostrada junto das pendentes (Agenda): a linha inteira fica esmaecida. */
    apagada?: boolean;
    onAbrir(): void;
};

export function MobileEntryRow({ circulo, titulo, observacao, detalhe, classeDetalhe, valor, apagada = false, onAbrir }: MobileEntryRowProps) {
    const pago = circulo.estado === "pago";
    const indicadorBaixa = <span aria-hidden className={cn("size-7.5 rounded-full",
        circulo.estado === "atrasada" ? circulo.classeAtrasada : circulo.classePendente ?? "border-2 border-muted-foreground/45")} />;
    const indicador = circulo.estado === "pendente" || circulo.estado === "atrasada" ? indicadorBaixa : (
        <span aria-hidden className={cn("grid size-7.5 place-items-center rounded-full", circulo.className)}>
            {pago ? <Check className="size-4 stroke-3" /> : <Minus className="size-4" />}
        </span>
    );

    return (
        <li className={cn("flex items-center gap-1 border-t border-divisoria first:border-t-0", apagada && "opacity-55")}>
            {circulo.onBaixar ? (
                <button type="button" aria-label={circulo.rotulo} onClick={circulo.onBaixar}
                    className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {indicador}
                </button>
            ) : (
                <span role="img" aria-label={circulo.rotulo} className="grid size-11 shrink-0 place-items-center">
                    {indicador}
                </span>
            )}
            <button type="button" onClick={onAbrir}
                className="flex min-h-14 min-w-0 flex-1 cursor-pointer items-center gap-x-2 rounded-lg py-2.5 pr-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="min-w-0 flex-1">
                    <span title={titulo} className="block truncate text-sm font-bold">{titulo}</span>
                    {observacao && (
                        <span title={observacao} className="block truncate text-xs font-semibold text-muted-foreground">
                            {observacao}
                        </span>
                    )}
                    <span title={detalhe} className={cn("block truncate text-xs font-semibold text-muted-foreground", classeDetalhe)}>
                        {detalhe}
                    </span>
                </span>
                <span className="shrink-0 font-titulo text-sm font-extrabold whitespace-nowrap tabular-nums">{valor}</span>
            </button>
        </li>
    );
}
