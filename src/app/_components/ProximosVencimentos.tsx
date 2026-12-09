import { cn } from "@/lib/utils";
import type { ItemResumo } from "@/lib/types/resumo.types";
import { diasAte, dinheiroDoItem, mesCurto } from "@/lib/utils/resumoUtils";
import { EsqueletoForma } from "@/components/Esqueleto";

type Props = {
    itens: ItemResumo[] | undefined;
    hoje: string;
    erro: boolean;
    carregando: boolean;
};

function Vencimento({ item, hoje }: { item: ItemResumo; hoje: string }) {
    const passou = diasAte(item.data, hoje) < 0;
    const despesa = item.tipo === "despesa";
    const situacao = passou ? (despesa ? "vencida" : "atrasada") : null;
    const texto = situacao ? `${item.descricao} · ${situacao}` : item.descricao;

    return (
        <li className="grid min-w-0 flex-1 grid-cols-[auto_1fr] gap-x-3 gap-y-px rounded-2xl bg-background px-3 py-2.5 text-[13px] font-semibold">
            <span
                className={cn(
                    "row-span-2 grid size-10 shrink-0 place-content-center rounded-[13px] text-center font-titulo text-[15px] leading-none font-extrabold",
                    !passou && "bg-[rgba(127,133,150,0.2)]",
                    passou && despesa && "bg-vencida",
                    passou && !despesa && "bg-atrasada",
                )}
            >
                {Number(item.data.slice(8, 10))}
                <small className="mt-0.5 block font-sans text-[8.5px] font-bold uppercase opacity-70">
                    {mesCurto(item.data)}
                </small>
            </span>
            {/* Só a descrição corta: "· vencida" fica sempre à vista. */}
            <span className="flex min-w-0" title={texto}>
                <span className="truncate">{item.descricao}</span>
                {situacao && <span className="shrink-0 whitespace-pre"> · {situacao}</span>}
            </span>
            <em className="font-titulo text-sm font-extrabold whitespace-nowrap not-italic tabular-nums">
                {dinheiroDoItem(item)}
            </em>
        </li>
    );
}

export function ProximosVencimentos({ itens, hoje, erro, carregando }: Props) {
    return (
        <section className={cn("col-span-12 min-w-0 rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border xl:col-span-7", carregando && "min-h-45.25")}>
            <h2 className="mb-2 font-titulo text-[17px] font-extrabold tracking-[-0.02em]">
                Próximos vencimentos
            </h2>
            {erro ? (
                <p className="text-[13.5px] font-semibold text-muted-foreground">Não foi possível carregar</p>
            ) : carregando ? (
                <div role="status" className="flex gap-2.5">
                    <span className="sr-only">Carregando</span>
                    {Array.from({ length: 3 }, (_, i) => <EsqueletoForma key={i} className="h-16 flex-1 rounded-2xl" />)}
                </div>
            ) : itens && itens.length === 0 ? (
                <p className="text-[13.5px] font-semibold text-muted-foreground">Nada pendente.</p>
            ) : (
                <ul className="flex items-center gap-2.5">
                    {itens?.map((item) => (
                        <Vencimento key={`${item.tipo}-${item.id}`} item={item} hoje={hoje} />
                    ))}
                </ul>
            )}
        </section>
    );
}
