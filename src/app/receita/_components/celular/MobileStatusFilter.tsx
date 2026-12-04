import type { ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import { textosDoTipo } from "@/lib/utils/lancamento";
import type { FiltroStatusLancamento } from "@/lib/hooks/lancamento/useTelaLancamentos";

type MobileStatusFilterProps = {
    status: FiltroStatusLancamento;
    contagem?: ResumoLancamentos["contagem"];
    categoria: string;
    atrasadas: boolean;
    onStatusChange(status: FiltroStatusLancamento): void;
    onRemoverCategoria(): void;
    onRemoverAtrasadas(): void;
};

const pilula = "min-h-10 shrink-0 cursor-pointer whitespace-nowrap rounded-full border bg-card px-2.75 text-[12.5px] font-bold outline-none aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring";

export function MobileStatusFilter({ status, contagem, categoria, atrasadas, onStatusChange, onRemoverCategoria, onRemoverAtrasadas }: MobileStatusFilterProps) {
    const opcoes: { valor: FiltroStatusLancamento; rotulo: string; quantidade?: number }[] = [
        { valor: "todos", rotulo: "Todos", quantidade: contagem?.todos },
        { valor: "pendente", rotulo: "Pendente", quantidade: contagem?.pendente },
        { valor: "pago", rotulo: textosDoTipo("receita").pago, quantidade: contagem?.pago },
        { valor: "cancelado", rotulo: "Cancelado" },
    ];

    return (
        <div role="group" aria-label="Filtrar por status" className="flex gap-1.5 overflow-x-auto scrollbar-hide">
            {opcoes.map(({ valor, rotulo, quantidade }) => (
                <button key={valor} type="button" aria-pressed={status === valor} className={pilula}
                    onClick={() => onStatusChange(valor)}>
                    {quantidade === undefined ? rotulo : `${rotulo} ${quantidade}`}
                </button>
            ))}
            {categoria !== "todas" && (
                <button type="button" title={categoria} className={`${pilula} max-w-44 truncate`} onClick={onRemoverCategoria}>
                    {categoria} ✕
                </button>
            )}
            {atrasadas && <button type="button" className={pilula} onClick={onRemoverAtrasadas}>Atrasadas ✕</button>}
        </div>
    );
}
