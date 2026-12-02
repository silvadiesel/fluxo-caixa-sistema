import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ItemResumo } from "@/lib/types/resumo.types";
import { diasAte, moeda } from "@/lib/utils/resumoUtils";
import { IconeTipo } from "./IconeTipo";

type Props = {
    itens: ItemResumo[] | undefined;
    hoje: string;
    erro: boolean;
};

function prazo(item: ItemResumo, dias: number) {
    if (dias < 0) {
        const verbo = item.tipo === "despesa" ? "venceu" : "atrasou";
        return dias === -1 ? `${verbo} ontem` : `${verbo} há ${-dias} dias`;
    }
    if (dias === 0) return "hoje";
    if (dias === 1) return "amanhã";
    return `em ${dias} dias`;
}

function Vencimento({ item, hoje }: { item: ItemResumo; hoje: string }) {
    const dias = diasAte(item.data, hoje);
    const quando = `${item.categoria} · ${prazo(item, dias)}`;

    return (
        <li className="flex items-center gap-2.5 border-t border-[#e3e8ee] py-2.75 first:border-t-0">
            <IconeTipo tipo={item.tipo} />
            <span className="min-w-0 flex-1">
                <b className="block truncate text-[14.5px] font-bold" title={item.descricao}>
                    {item.descricao}
                </b>
                <span
                    className={cn(
                        "block truncate text-xs font-semibold",
                        dias < 0 ? "text-[#c2412d]" : "text-muted-foreground",
                    )}
                    title={quando}
                >
                    {quando}
                </span>
                <span className="mt-0.5 block font-titulo text-[13.5px] font-extrabold whitespace-nowrap tabular-nums">
                    {moeda(item.valor)}
                </span>
            </span>
        </li>
    );
}

export function VencimentosCelular({ itens, hoje, erro }: Props) {
    return (
        <section className="rounded-3xl bg-card p-4 ring-1 ring-border">
            <h2 className="mb-2.5 flex items-center font-titulo text-base font-extrabold tracking-[-0.01em]">
                Próximos vencimentos
                <Link href="/calendario" className="relative ml-auto font-sans text-[12.5px] font-bold text-[#55607a] underline before:absolute before:inset-x-0 before:-inset-y-3 before:content-['']">
                    ver agenda
                </Link>
            </h2>
            {erro ? (
                <p className="py-2.5 text-[13.5px] font-semibold text-muted-foreground">Não foi possível carregar</p>
            ) : itens && itens.length === 0 ? (
                <p className="py-2.5 text-[13.5px] font-semibold text-muted-foreground">Nada pendente.</p>
            ) : (
                <ul>
                    {itens?.map((item) => (
                        <Vencimento key={`${item.tipo}-${item.id}`} item={item} hoje={hoje} />
                    ))}
                </ul>
            )}
        </section>
    );
}
