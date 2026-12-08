import type { KeyboardEvent } from "react";
import { Check } from "lucide-react";
import { PARTES_DESPESA, ROTULOS_PARTE, type ParteDespesa } from "@/lib/types/dre.types";
import { cn } from "@/lib/utils";

type SeletorParteProps = {
    valor: ParteDespesa;
    onChange(parte: ParteDespesa): void;
    variante: "lista" | "cartoes";
    rotuloId?: string;
};

const PROXIMA: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

/**
 * Escolha da parte do DRE: cartões com título e detalhe no modal, pílulas com o título na lista do celular.
 * Teclado de radiogroup: Tab entra só na opção marcada e as setas mudam a escolha.
 */
export function SeletorParte({ valor, onChange, variante, rotuloId }: SeletorParteProps) {
    const cartoes = variante === "cartoes";

    function mover(e: KeyboardEvent<HTMLButtonElement>, parte: ParteDespesa) {
        const passo = PROXIMA[e.key];
        if (!passo) return;
        e.preventDefault();
        const i = (PARTES_DESPESA.indexOf(parte) + passo + PARTES_DESPESA.length) % PARTES_DESPESA.length;
        onChange(PARTES_DESPESA[i]);
        e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("[role=radio]")[i]?.focus();
    }

    return (
        <div role="radiogroup" aria-labelledby={rotuloId}
            className={cartoes ? "flex flex-col gap-1.5" : "flex flex-wrap gap-1.5"}>
            {PARTES_DESPESA.map((parte) => {
                const { titulo, detalhe } = ROTULOS_PARTE[parte];
                const marcada = parte === valor;
                return (
                    <button key={parte} type="button" role="radio" aria-checked={marcada} tabIndex={marcada ? 0 : -1}
                        onClick={() => onChange(parte)} onKeyDown={(e) => mover(e, parte)}
                        className={cn(
                            "cursor-pointer text-left outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default disabled:opacity-50",
                            cartoes
                                ? "flex items-center gap-3 rounded-[14px] bg-background px-3.5 py-2.75 text-[13.5px] font-bold aria-checked:ring-2 aria-checked:ring-primary aria-checked:ring-inset"
                                : "min-h-11 rounded-full bg-background px-3.5 text-[13.5px] font-bold text-[#55607a] aria-checked:bg-primary aria-checked:text-primary-foreground",
                        )}>
                        {cartoes ? (
                            <>
                                <span className="min-w-0 flex-1">
                                    {titulo}
                                    <small className="block text-[12px] font-medium text-muted-foreground">{detalhe}</small>
                                </span>
                                {marcada && <Check aria-hidden className="size-4 shrink-0" />}
                            </>
                        ) : titulo}
                    </button>
                );
            })}
        </div>
    );
}
