import Link from "next/link";
import type { ItemResumo } from "@/lib/types/resumo.types";
import { dinheiroDoItem, rotuloQuando } from "@/lib/utils/resumoUtils";
import { IconeTipo } from "./IconeTipo";
import { cn } from "@/lib/utils";
import { EsqueletoLinhas } from "@/components/Esqueleto";

type Props = {
    itens: ItemResumo[] | undefined;
    hoje: string;
    erro: boolean;
    carregando: boolean;
};

function Atividade({ item, hoje }: { item: ItemResumo; hoje: string }) {
    const quando = `${item.categoria} · ${rotuloQuando(item.data, hoje).toLowerCase()}`;

    return (
        <li className="flex items-center gap-2.5 border-t border-[#e3e8ee] py-2.75 first:border-t-0">
            <IconeTipo tipo={item.tipo} />
            <span className="min-w-0 flex-1">
                <b className="block truncate text-[14.5px] font-bold" title={item.descricao}>
                    {item.descricao}
                </b>
                <span className="block truncate text-xs font-semibold text-muted-foreground" title={quando}>
                    {quando}
                </span>
            </span>
            <span className="font-titulo text-[14.5px] font-extrabold whitespace-nowrap tabular-nums">
                {dinheiroDoItem(item)}
            </span>
        </li>
    );
}

export function UltimasAtividades({ itens, hoje, erro, carregando }: Props) {
    return (
        <section className={cn("rounded-3xl bg-card p-4 ring-1 ring-border", carregando && "min-h-77")}>
            <h2 className="mb-2.5 flex items-center font-titulo text-base font-extrabold tracking-[-0.01em]">
                Últimas atividades
                <Link href="/despesa" className="relative ml-auto font-sans text-[12.5px] font-bold text-[#55607a] underline before:absolute before:inset-x-0 before:-inset-y-3 before:content-['']">
                    ver todas
                </Link>
            </h2>
            {erro ? (
                <p className="py-2.5 text-[13.5px] font-semibold text-muted-foreground">Não foi possível carregar</p>
            ) : carregando ? (
                <EsqueletoLinhas linhas={4} />
            ) : itens && itens.length === 0 ? (
                <p className="py-2.5 text-[13.5px] font-semibold text-muted-foreground">Nenhum lançamento ainda.</p>
            ) : (
                <ul>
                    {itens?.map((item) => (
                        <Atividade key={`${item.tipo}-${item.id}`} item={item} hoje={hoje} />
                    ))}
                </ul>
            )}
        </section>
    );
}
