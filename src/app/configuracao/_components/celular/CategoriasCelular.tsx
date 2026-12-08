import { Plus, Search } from "lucide-react";
import { LoadingDots } from "@/components/lancamento/lista/LoadingDots";
import { Switch } from "@/components/ui/switch";
import type { Categoria } from "@/lib/hooks/useCategorias";
import { cn } from "@/lib/utils";
import { parteDaCategoria, usoDaCategoria } from "../../textosCategoria";
import type { Filtro, useCategoriasConfig } from "../../useCategoriasConfig";
import type { Natureza } from "../../useTelaConfiguracao";

type CategoriasCelularProps = {
    natureza: Natureza;
    categorias: ReturnType<typeof useCategoriasConfig>;
    onEditar(c: Categoria): void;
    onNova(): void;
};

const FILTROS: { valor: Filtro; nome: string }[] = [
    { valor: "todas", nome: "Todas" },
    { valor: "ativas", nome: "Ativas" },
    { valor: "inativas", nome: "Inativas" },
];

const foco = "outline-none focus-visible:ring-2 focus-visible:ring-ring";
const cartao = "rounded-3xl bg-card ring-1 ring-border";
const mensagem = "py-5 text-center text-sm font-semibold text-muted-foreground";

export function CategoriasCelular({ natureza, categorias, onEditar, onNova }: CategoriasCelularProps) {
    const { busca, setBusca, filtro, setFiltro, contagens, visiveis } = categorias;

    return (
        <>
            <label className="mb-2.5 flex h-11.5 items-center gap-2 rounded-full bg-card px-3.5 text-muted-foreground ring-1 ring-border focus-within:ring-2 focus-within:ring-lima-forte">
                <Search aria-hidden className="size-4.5 shrink-0" />
                <input type="search" aria-label="Buscar categoria" placeholder="Buscar categoria…" value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-[14.5px] font-semibold text-foreground outline-none placeholder:text-muted-foreground" />
            </label>

            <div role="group" aria-label="Filtro" className="-mx-3.5 mb-3 flex scrollbar-hide gap-1.75 overflow-x-auto px-3.5 py-px">
                {FILTROS.map(({ valor, nome }) => (
                    <button key={valor} type="button" aria-pressed={filtro === valor} onClick={() => setFiltro(valor)}
                        className={cn("min-h-10 shrink-0 cursor-pointer rounded-full px-3.25 text-[13px] font-bold whitespace-nowrap tabular-nums", foco,
                            filtro === valor ? "bg-primary text-primary-foreground" : "bg-card text-[#55607a] ring-1 ring-border")}>
                        {contagens ? `${nome} ${contagens[valor]}` : nome}
                    </button>
                ))}
            </div>

            <div className={cn(cartao, "px-4 py-1")}>
                {categorias.carregando ? (
                    <div className={mensagem}><LoadingDots /></div>
                ) : categorias.erroAoCarregar ? (
                    <div className="py-5 text-center">
                        <p role="status" className="text-sm font-semibold text-muted-foreground">Não foi possível carregar as categorias.</p>
                        <button type="button" onClick={categorias.tentarDeNovo}
                            className={cn("mt-3 min-h-11 cursor-pointer rounded-full bg-primary px-4.5 text-sm font-extrabold text-primary-foreground", foco)}>
                            Tentar de novo
                        </button>
                    </div>
                ) : visiveis.length === 0 ? (
                    <p className={mensagem}>Nenhuma categoria encontrada.</p>
                ) : (
                    <ul aria-label="Categorias">
                        {visiveis.map((c) => (
                            <li key={c.id} className="flex items-center gap-2.5 border-t border-[#e3e8ee] first:border-t-0">
                                <button type="button" onClick={() => onEditar(c)}
                                    className={cn("min-h-15 min-w-0 flex-1 cursor-pointer py-2.75 text-left", foco, !c.ativo && "opacity-50")}>
                                    <b title={c.nome} className="block truncate text-[14.5px] font-bold">{c.nome}</b>
                                    <span title={`${parteDaCategoria(natureza, c)} · ${usoDaCategoria(c.emUso)}`}
                                        className="block truncate text-[12px] font-semibold text-muted-foreground">
                                        {`${parteDaCategoria(natureza, c)} · ${usoDaCategoria(c.emUso)}`}
                                    </span>
                                </button>
                                <Switch checked={c.ativo} onCheckedChange={() => void categorias.alternarAtiva(c)}
                                    disabled={categorias.processandoId === c.id} aria-label={`Ativa: ${c.nome}`}
                                    className={interruptorCls} />
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="fixed inset-x-4 bottom-[calc(22px+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-160">
                <button type="button" onClick={onNova}
                    className={cn("flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-primary py-4.25 text-[15.5px] font-extrabold text-primary-foreground shadow-[0_14px_30px_rgba(43,54,72,0.3)]", foco)}>
                    <Plus aria-hidden className="size-5" /> Nova categoria
                </button>
            </div>
        </>
    );
}

/** Interruptor de 46×28 do mockup, com a área de toque estendida para 44px. */
export const interruptorCls =
    "relative cursor-pointer px-0.5 after:absolute after:-inset-2 after:content-[''] data-[size=default]:h-7! data-[size=default]:w-11.5! data-[state=checked]:bg-lima-forte data-[state=unchecked]:bg-[#cfd6df] [&>span]:size-5.5! [&>span]:data-[state=checked]:translate-x-4.5";
