import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ErroRelatorio({ onTentarDeNovo, className }: { onTentarDeNovo(): void; className?: string }) {
    return (
        <div className={cn("grid min-h-100 place-items-center rounded-bloco bg-card p-6 ring-1 ring-border", className)}>
            <div className="text-center">
                <p role="status" className="text-sm font-semibold text-muted-foreground">Não foi possível carregar o relatório.</p>
                <Button type="button" onClick={onTentarDeNovo}
                    className="mt-3.5 h-auto cursor-pointer rounded-full px-4.25 py-2.75 text-[13.5px] font-extrabold">
                    Tentar de novo
                </Button>
            </div>
        </div>
    );
}
