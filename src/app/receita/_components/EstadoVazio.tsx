import { Button } from "@/components/ui/button";

type EstadoVazioProps = {
    temFiltro: boolean;
    onLimparFiltros(): void;
    onNova(): void;
};

export function EstadoVazio({ temFiltro, onLimparFiltros, onNova }: EstadoVazioProps) {
    return (
        <div className="flex flex-col items-center gap-3 rounded-bloco bg-card p-6 text-center text-sm font-semibold text-muted-foreground ring-1 ring-border">
            <p>{temFiltro ? "Nenhuma receita com esses filtros." : "Nenhuma receita neste período."}</p>
            <Button type="button" size="sm" onClick={temFiltro ? onLimparFiltros : onNova} className="cursor-pointer rounded-full font-extrabold">
                {temFiltro ? "Limpar filtros" : "+ Nova receita"}
            </Button>
        </div>
    );
}
