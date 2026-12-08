import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ItemResumo } from "@/lib/types/resumo.types";
import { diasAte, moeda } from "@/lib/utils/resumoUtils";
import { IconeTipo } from "./IconeTipo";
import { LoadingDots } from "@/components/lancamento/lista/LoadingDots";

type UpcomingDueListProps = {
    itens: ItemResumo[] | undefined;
    hoje: string;
    erro: boolean;
    carregando: boolean;
    onBaixar(item: ItemResumo): void;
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

type UpcomingDueRowProps = Pick<UpcomingDueListProps, "hoje" | "onBaixar"> & { item: ItemResumo };

function UpcomingDueRow({ item, hoje, onBaixar }: UpcomingDueRowProps) {
    const dias = diasAte(item.data, hoje);
    const quando = `${item.categoria} · ${prazo(item, dias)}`;
    const rotuloBaixa = item.tipo === "despesa" ? "Paguei" : "Recebi";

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
            <button
                type="button"
                aria-label={`${rotuloBaixa}: ${item.descricao}`}
                onClick={() => onBaixar(item)}
                className="relative shrink-0 cursor-pointer rounded-full bg-[#2b3648] px-3.25 py-2 text-xs leading-4 font-extrabold text-white outline-none before:absolute before:inset-x-0 before:-inset-y-1 before:content-[''] focus-visible:ring-2 focus-visible:ring-ring"
            >
                {rotuloBaixa}
            </button>
        </li>
    );
}

export function VencimentosCelular({ itens, hoje, erro, carregando, onBaixar }: UpcomingDueListProps) {
    return (
        <section className={cn("rounded-3xl bg-card p-4 ring-1 ring-border", carregando && "min-h-78.5")}>
            <h2 className="mb-2.5 flex items-center font-titulo text-base font-extrabold tracking-[-0.01em]">
                Próximos vencimentos
                <Link href="/calendario" className="relative ml-auto font-sans text-[12.5px] font-bold text-[#55607a] underline before:absolute before:inset-x-0 before:-inset-y-3 before:content-['']">
                    ver agenda
                </Link>
            </h2>
            {erro ? (
                <p className="py-2.5 text-[13.5px] font-semibold text-muted-foreground">Não foi possível carregar</p>
            ) : carregando ? (
                <LoadingDots />
            ) : itens && itens.length === 0 ? (
                <p className="py-2.5 text-[13.5px] font-semibold text-muted-foreground">Nada pendente.</p>
            ) : (
                <ul>
                    {itens?.map((item) => (
                        <UpcomingDueRow key={`${item.tipo}-${item.id}`} item={item} hoje={hoje} onBaixar={onBaixar} />
                    ))}
                </ul>
            )}
        </section>
    );
}
