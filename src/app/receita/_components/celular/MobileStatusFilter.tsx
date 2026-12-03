import type { ResumoReceitas } from "@/lib/types/receitaLista.types";
import type { StatusUI } from "../../utils";

type MobileStatusFilterProps = {
    status: StatusUI;
    contagem?: ResumoReceitas["contagem"];
    categoria: string;
    atrasadas: boolean;
    onStatusChange(status: StatusUI): void;
    onRemoverCategoria(): void;
    onRemoverAtrasadas(): void;
};

const pilula = "min-h-10 shrink-0 cursor-pointer whitespace-nowrap rounded-full border bg-card px-2.75 text-[12.5px] font-bold outline-none aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring";

export function MobileStatusFilter({ status, contagem, categoria, atrasadas, onStatusChange, onRemoverCategoria, onRemoverAtrasadas }: MobileStatusFilterProps) {
    const opcoes: { valor: StatusUI; rotulo: string; quantidade?: number }[] = [
        { valor: "todos", rotulo: "Todos", quantidade: contagem?.todos },
        { valor: "Pendente", rotulo: "Pendente", quantidade: contagem?.pendente },
        { valor: "Recebido", rotulo: "Recebido", quantidade: contagem?.recebido },
        { valor: "Cancelado", rotulo: "Cancelado" },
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
