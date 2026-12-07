import { Download } from "lucide-react";
import { CampoBusca } from "@/components/busca-global/CampoBusca";
import { Button } from "@/components/ui/button";
import type { PeriodoPreset } from "@/lib/types/relatorio.types";
import { cn } from "@/lib/utils";

const PERIODOS: { valor: PeriodoPreset; nome: string }[] = [
    { valor: "mes-atual", nome: "Mês atual" },
    { valor: "trimestre", nome: "Trimestre (3 meses)" },
    { valor: "ano", nome: "Ano atual" },
    { valor: "personalizado", nome: "Período personalizado" },
];

type RelatorioHeaderProps = {
    periodo: PeriodoPreset;
    rotuloPersonalizado: string;
    podeExportar: boolean;
    onPeriodo(periodo: PeriodoPreset): void;
    onExportar?(): void;
};

export function RelatorioHeader({ periodo, rotuloPersonalizado, podeExportar, onPeriodo, onExportar }: RelatorioHeaderProps) {
    return (
        <header className="flex flex-wrap items-center gap-3.5 px-1.5 pt-0.5">
            <div>
                <h1 className="font-titulo text-2xl font-extrabold tracking-[-0.02em]">Relatórios</h1>
                <p className="mt-px text-[12.5px] font-semibold text-muted-foreground">
                    Demonstrativo de Resultado do Exercício (DRE)
                </p>
            </div>
            <div role="group" aria-label="Período" className="flex flex-wrap gap-1 rounded-full bg-background p-1">
                {PERIODOS.map(({ valor, nome }) => (
                    <button key={valor} type="button" aria-pressed={periodo === valor} onClick={() => onPeriodo(valor)}
                        className={cn(
                            "cursor-pointer rounded-full px-2.5 py-1.5 text-[12.5px] font-extrabold whitespace-nowrap tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            periodo === valor ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                        )}>
                        {valor === "personalizado" && periodo === "personalizado" ? rotuloPersonalizado : nome}
                    </button>
                ))}
            </div>
            <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-2.5">
                <CampoBusca />
                <Button type="button" variant="outline" onClick={onExportar} disabled={!podeExportar || !onExportar}
                    className="h-auto cursor-pointer rounded-full border-0 bg-card px-4.25 py-2.75 text-[13.5px] font-extrabold ring-1 ring-border">
                    <Download aria-hidden className="size-4.5" /> Exportar PDF
                </Button>
            </div>
        </header>
    );
}
