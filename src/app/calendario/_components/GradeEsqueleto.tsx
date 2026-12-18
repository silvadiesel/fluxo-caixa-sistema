import { EsqueletoForma } from "@/components/Esqueleto";
import { cn } from "@/lib/utils";

/** O mês que ainda carrega: a linha dos dias da semana e cinco semanas de células. */
export function GradeEsqueleto({ classeCelula, className }: { classeCelula: string; className?: string }) {
    return (
        <div role="status" className={cn("grid grid-cols-7 content-start gap-1.5", className)}>
            <span className="sr-only">Carregando</span>
            {Array.from({ length: 7 }, (_, i) => (
                <EsqueletoForma key={`semana-${i}`} className="mx-auto mb-1 h-3 w-8" />
            ))}
            {Array.from({ length: 35 }, (_, i) => (
                <EsqueletoForma key={i} className={cn("rounded-xl", classeCelula)} />
            ))}
        </div>
    );
}
