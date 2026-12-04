import { Button } from "@/components/ui/button";

type EmptyStateProps = {
    temFiltro: boolean;
    textoVazio: string;
    textoFiltro: string;
    rotuloNovo: string;
    onLimparFiltros(): void;
    onNova(): void;
};

export function EmptyState({ temFiltro, textoVazio, textoFiltro, rotuloNovo, onLimparFiltros, onNova }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center gap-3 rounded-bloco bg-card p-6 text-center text-sm font-semibold text-muted-foreground ring-1 ring-border">
            <p>{temFiltro ? textoFiltro : textoVazio}</p>
            <Button type="button" size="sm" onClick={temFiltro ? onLimparFiltros : onNova} className="cursor-pointer rounded-full font-extrabold">
                {temFiltro ? "Limpar filtros" : rotuloNovo}
            </Button>
        </div>
    );
}
