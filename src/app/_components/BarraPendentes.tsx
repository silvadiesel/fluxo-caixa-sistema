import { cn } from "@/lib/utils";

type Props = { aReceber: number; aPagar: number; className?: string };

// Proporção entre o que falta receber e o que falta pagar. Os dois valores já aparecem nos cartões
// ao lado, então a barra fica fora da árvore de acessibilidade.
export function BarraPendentes({ aReceber, aPagar, className }: Props) {
    if (aReceber <= 0 && aPagar <= 0) return null;

    return (
        <div aria-hidden className={cn("mt-3.5", className)}>
            <div className="flex h-2 gap-0.75">
                {aReceber > 0 && <span className="min-w-2 rounded-full bg-lima-forte" style={{ flexGrow: aReceber, flexBasis: 0 }} />}
                {aPagar > 0 && <span className="min-w-2 rounded-full bg-coral-forte" style={{ flexGrow: aPagar, flexBasis: 0 }} />}
            </div>
            <div className="mt-1.5 flex justify-between gap-2 text-[11.5px] font-bold text-[#55607a]">
                {aReceber > 0 && <span className="flex items-center gap-1.25"><i className="size-2 rounded-full bg-lima-forte" />a receber</span>}
                {aPagar > 0 && <span className="ml-auto flex items-center gap-1.25"><i className="size-2 rounded-full bg-coral-forte" />a pagar</span>}
            </div>
        </div>
    );
}
