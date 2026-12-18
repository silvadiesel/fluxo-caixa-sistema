import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TipoLancamento } from "@/lib/types/lancamento.types";

export function IconeTipo({ tipo }: { tipo: TipoLancamento }) {
    const Icone = tipo === "receita" ? ArrowUpRight : ArrowDownRight;
    return (
        <span
            aria-hidden
            className={cn(
                "grid size-9 shrink-0 place-items-center rounded-[12px]",
                tipo === "receita" ? "bg-lima" : "bg-coral",
            )}
        >
            <Icone className="size-4.5" />
        </span>
    );
}
