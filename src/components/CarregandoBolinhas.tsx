import { cn } from "@/lib/utils";

/** As bolinhas do carregando de Relatórios, em versão curta: sem frase e menores. */
export function CarregandoBolinhas({ className }: { className?: string }) {
    return (
        <div role="status" className={cn("flex h-10 items-end justify-center gap-2", className)}>
            <span className="sr-only">Carregando</span>
            {Array.from({ length: 5 }, (_, i) => (
                <span key={i} aria-hidden style={{ animationDelay: `${(i * 0.12).toFixed(2)}s` }}
                    className={cn("block size-3 animate-bolinha rounded-full motion-reduce:animate-none",
                        i % 2 === 0 ? "bg-lima-forte" : "bg-coral-forte")} />
            ))}
        </div>
    );
}
