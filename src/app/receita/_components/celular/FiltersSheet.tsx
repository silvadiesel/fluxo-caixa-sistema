import { useState } from "react";
import { Search } from "lucide-react";
import { Folha, botaoFolhaCls } from "@/components/lancamento/Folha";
import type { Categoria } from "@/lib/hooks/useCategorias";
import type { OrdemLista } from "@/lib/types/receitaLista.types";
import { cn } from "@/lib/utils";
import { semAcento } from "@/lib/utils/lancamento";

type FiltersSheetProps = {
    ordem: OrdemLista;
    categoria: string;
    categorias: Categoria[];
    onFechar(): void;
    onLimpar(): void;
    onAplicar(ordem: OrdemLista, categoria: string): void;
};

const ordens = [
    { valor: "hoje", nome: "Hoje primeiro" },
    { valor: "novas", nome: "Mais novas" },
    { valor: "antigas", nome: "Mais antigas" },
] as const;

const pilula = "min-h-11 min-w-0 cursor-pointer truncate rounded-full bg-background px-3.5 text-sm font-bold outline-none aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:ring-2 focus-visible:ring-ring";

function useRascunhoFiltros(ordem: OrdemLista, categoria: string, categorias: Categoria[]) {
    const [ordemEscolhida, setOrdem] = useState(ordem);
    const [categoriaEscolhida, setCategoria] = useState(categoria);
    const [busca, setBusca] = useState("");
    const termo = semAcento(busca.trim());
    const visiveis = categorias.filter(({ nome }) => semAcento(nome).includes(termo));

    return { ordemEscolhida, setOrdem, categoriaEscolhida, setCategoria, busca, setBusca, visiveis };
}

export function FiltersSheet({ ordem, categoria, categorias, onFechar, onLimpar, onAplicar }: FiltersSheetProps) {
    const { ordemEscolhida, setOrdem, categoriaEscolhida, setCategoria, busca, setBusca, visiveis } =
        useRascunhoFiltros(ordem, categoria, categorias);

    return (
        <Folha open onOpenChange={(aberto) => { if (!aberto) onFechar(); }} titulo="Filtrar e ordenar">
            <div className="min-h-0 space-y-3 overflow-y-auto p-0.5">
                <fieldset>
                    <legend className="mb-1.5 text-sm font-extrabold">Ordem</legend>
                    <div className="flex flex-wrap gap-2">
                        {ordens.map(({ valor, nome }) => (
                            <button key={valor} type="button" aria-pressed={ordemEscolhida === valor}
                                className={pilula} onClick={() => setOrdem(valor)}>
                                {nome}
                            </button>
                        ))}
                    </div>
                </fieldset>
                <fieldset>
                    <legend className="mb-1.5 text-sm font-extrabold">Categoria</legend>
                    <label className="mb-2 flex min-h-11 items-center gap-2 rounded-full border bg-background px-3.5 focus-within:ring-2 focus-within:ring-ring">
                        <Search aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                        <input type="search" aria-label="Buscar categoria" placeholder="Buscar categoria…"
                            className="min-w-0 flex-1 text-sm outline-none" value={busca} onChange={(evento) => setBusca(evento.target.value)} />
                    </label>
                    <div className="flex flex-wrap gap-2">
                        <button type="button" aria-pressed={categoriaEscolhida === "todas"} className={pilula}
                            onClick={() => setCategoria("todas")}>
                            Todas
                        </button>
                        {visiveis.map(({ id, nome }) => (
                            <button key={id} type="button" title={nome} aria-pressed={categoriaEscolhida === nome}
                                className={pilula} onClick={() => setCategoria(nome)}>
                                {nome}
                            </button>
                        ))}
                    </div>
                    {visiveis.length === 0 && (
                        <p className="mt-2 text-sm font-semibold text-muted-foreground">Nenhuma categoria encontrada.</p>
                    )}
                </fieldset>
            </div>
            <div className="mt-4 flex shrink-0 gap-2.5">
                <button type="button" className={botaoFolhaCls} onClick={onLimpar}>Limpar</button>
                <button type="button" className={cn(botaoFolhaCls, "flex-[1.4] bg-primary px-2 text-primary-foreground")}
                    onClick={() => onAplicar(ordemEscolhida, categoriaEscolhida)}>
                    Ver lançamentos
                </button>
            </div>
        </Folha>
    );
}
