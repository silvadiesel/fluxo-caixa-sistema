import { cn } from "@/lib/utils";
import { CORES, type Situacao } from "../calendarioUtils";

const TEXTOS: Record<Situacao, string> = {
    aPagar: "despesa a pagar",
    aReceber: "receita a receber",
    vencida: "despesa vencida",
    atrasada: "receita atrasada",
    paga: "despesa paga",
    recebida: "receita recebida",
};

/** No celular, os textos curtos do mockup ("A pagar", "Vencida"). */
const TEXTOS_CURTOS: Record<Situacao, string> = {
    aPagar: "A pagar",
    aReceber: "A receber",
    vencida: "Vencida",
    atrasada: "Atrasada",
    paga: "Paga",
    recebida: "Recebida",
};

export function LegendaCores({ curta = false }: { curta?: boolean }) {
    const textos = curta ? TEXTOS_CURTOS : TEXTOS;
    return (
        <ul aria-label="Legenda" className={cn("flex flex-wrap text-muted-foreground",
            curta ? "mx-2 mt-3 gap-x-4 gap-y-1.5 text-[12.5px] font-bold" : "mx-1 mt-3 gap-4 text-[11.5px] font-bold")}>
            {(Object.keys(textos) as Situacao[]).map((situacao) => (
                <li key={situacao} className="flex items-center gap-1.5">
                    <i aria-hidden className={cn(curta ? "size-2.5 rounded-[3px]" : "size-3 rounded-sm", CORES[situacao].etiqueta)} />
                    {textos[situacao]}
                </li>
            ))}
        </ul>
    );
}
