import type { CSSProperties } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// A cor sai do texto em volta: o mesmo cinza claro no cartão branco e no bloco lima ou coral.
const cor = "bg-current/10";

/** No lugar de um valor que ainda carrega, com o tamanho medido na fonte dele. */
export function Esqueleto({ className }: { className?: string }) {
    return (
        <span role="status" className="inline-flex max-w-full align-middle">
            <span className="sr-only">Carregando</span>
            <Skeleton className={cn(cor, "h-[0.8em] w-[5.5em]", className)} />
        </span>
    );
}

/** Uma lista que ainda carrega: linhas no formato das contas, com ícone, nome, detalhe e valor. */
export function EsqueletoLinhas({ linhas, icone = true, className }: { linhas: number; icone?: boolean; className?: string }) {
    return (
        <div role="status" className={cn("flex flex-col", className)}>
            <span className="sr-only">Carregando</span>
            {Array.from({ length: linhas }, (_, i) => (
                <div key={i} aria-hidden className="flex items-center gap-2.75 py-2.5">
                    {icone && <Skeleton className={cn(cor, "size-8.5 shrink-0 rounded-full")} />}
                    <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <Skeleton className={cn(cor, "h-3.5", i % 2 ? "w-1/2" : "w-2/5")} />
                        <Skeleton className={cn(cor, "h-3", i % 2 ? "w-1/3" : "w-3/5")} />
                    </span>
                    <Skeleton className={cn(cor, "h-4 w-20 shrink-0")} />
                </div>
            ))}
        </div>
    );
}

/** Um bloco qualquer que ainda carrega (barra de gráfico, célula, cartão), sem anúncio próprio. */
export function EsqueletoForma({ className, style }: { className?: string; style?: CSSProperties }) {
    return <Skeleton aria-hidden className={cn(cor, className)} style={style} />;
}
