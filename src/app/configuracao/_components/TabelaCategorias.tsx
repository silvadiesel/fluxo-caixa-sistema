import { useId } from "react";
import { Check, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { LoadingDots } from "@/components/lancamento/lista/LoadingDots";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { Categoria } from "@/lib/hooks/useCategorias";
import { PARTES_DESPESA, ROTULOS_PARTE, parteDaDespesa, type ParteDespesa } from "@/lib/types/dre.types";
import { cn } from "@/lib/utils";
import { usoDaCategoria } from "../textosCategoria";
import type { Filtro, useCategoriasConfig } from "../useCategoriasConfig";
import type { EdicaoNome, Natureza } from "../useTelaConfiguracao";

type TabelaCategoriasProps = {
    natureza: Natureza;
    categorias: ReturnType<typeof useCategoriasConfig>;
    edicao: EdicaoNome | null;
    onEditar(c: Categoria): void;
    onMudarNome(nome: string): void;
    onSalvarNome(c: Categoria): void;
    onCancelarEdicao(): void;
    onNova(): void;
    onExcluir(c: Categoria): void;
};

const TEXTOS: Record<Natureza, { titulo: string; descricao: string }> = {
    despesa: { titulo: "Categorias de Despesas", descricao: "Defina as categorias de despesas da sua empresa" },
    receita: { titulo: "Categorias de Receitas", descricao: "Defina as categorias de receitas da sua empresa" },
};

const FILTROS: { valor: Filtro; nome: string }[] = [
    { valor: "todas", nome: "Todas" },
    { valor: "ativas", nome: "Ativas" },
    { valor: "inativas", nome: "Inativas" },
];

const botaoIcone = "cursor-pointer rounded-full bg-background text-[#55607a] hover:bg-border";

export function TabelaCategorias({
    natureza, categorias, edicao, onEditar, onMudarNome, onSalvarNome, onCancelarEdicao, onNova, onExcluir,
}: TabelaCategoriasProps) {
    const { titulo, descricao } = TEXTOS[natureza];
    const { busca, setBusca, filtro, setFiltro, contagens, visiveis } = categorias;
    const tituloId = useId();

    return (
        <section aria-labelledby={tituloId}>
            <h2 id={tituloId} className="mb-0.5 font-titulo text-[17px] font-extrabold tracking-[-0.02em]">{titulo}</h2>
            <p className="text-[12.5px] font-semibold text-muted-foreground">{descricao}</p>

            <div className="mt-6.5 flex flex-wrap items-center gap-2">
                <div className="relative min-w-62.5 flex-1">
                    <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground" />
                    <input type="search" aria-label="Buscar categoria" placeholder="Buscar categoria…" value={busca}
                        onChange={(e) => setBusca(e.target.value)}
                        className="w-full rounded-full bg-background py-2.25 pr-3.5 pl-10 text-[13px] font-semibold outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring" />
                </div>
                <div role="group" aria-label="Filtro" className="flex gap-1 rounded-full bg-background p-1">
                    {FILTROS.map(({ valor, nome }) => (
                        <button key={valor} type="button" aria-pressed={filtro === valor} onClick={() => setFiltro(valor)}
                            className={cn(
                                "cursor-pointer rounded-full px-3 py-1.5 text-[12.5px] font-extrabold whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                filtro === valor ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-border",
                            )}>
                            {nome}{contagens && <> <span className="ml-0.5 opacity-60 tabular-nums">{contagens[valor]}</span></>}
                        </button>
                    ))}
                </div>
                <Button type="button" onClick={onNova}
                    className="h-auto cursor-pointer rounded-full px-4.25 py-2.75 text-[13.5px] font-extrabold">
                    <Plus aria-hidden className="size-4.5" /> Nova categoria
                </Button>
            </div>

            {categorias.carregando ? (
                <div className="py-10 text-center text-sm font-semibold text-muted-foreground"><LoadingDots /></div>
            ) : categorias.erroAoCarregar ? (
                <div className="py-10 text-center">
                    <p role="status" className="text-sm font-semibold text-muted-foreground">Não foi possível carregar as categorias.</p>
                    <Button type="button" onClick={categorias.tentarDeNovo}
                        className="mt-3.5 h-auto cursor-pointer rounded-full px-4.25 py-2.75 text-[13.5px] font-extrabold">
                        Tentar de novo
                    </Button>
                </div>
            ) : (
                <table className="mt-0.5 w-full table-fixed border-collapse">
                    <colgroup>
                        <col />
                        {/* A coluna da parte cabe "Antes do Resultado Operacional" inteiro; quem corta é o nome. */}
                        <col className="w-68" />
                        <col className="w-29" />
                        <col className="w-16" />
                        <col className="w-24" />
                    </colgroup>
                    <thead>
                        <tr className="text-left text-[11px] font-extrabold tracking-[0.07em] text-muted-foreground uppercase">
                            <th className="px-1.5 pt-3.5 pb-2">Nome</th>
                            <th className="px-1.5 pt-3.5 pb-2">Onde aparece no relatório</th>
                            <th className="px-1.5 pt-3.5 pb-2">Em uso</th>
                            <th className="px-1.5 pt-3.5 pb-2">Ativa</th>
                            <th className="px-1.5 pt-3.5 pb-2"><span className="sr-only">Ações</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        {visiveis.length === 0 ? (
                            <tr className="border-t-2 border-dashed border-divisoria">
                                <td colSpan={5} className="py-8.5 text-center text-sm font-semibold text-muted-foreground">
                                    Nenhuma categoria encontrada.
                                </td>
                            </tr>
                        ) : visiveis.map((c) => (
                            <LinhaCategoria key={c.id} natureza={natureza} categoria={c}
                                editando={edicao?.id === c.id ? edicao : null}
                                processando={categorias.processandoId === c.id}
                                onMudarParte={(parte) => void categorias.mudarParte(c, parte)}
                                onAlternar={() => void categorias.alternarAtiva(c)}
                                onEditar={() => onEditar(c)} onMudarNome={onMudarNome}
                                onSalvarNome={() => onSalvarNome(c)} onCancelarEdicao={onCancelarEdicao}
                                onExcluir={() => onExcluir(c)} />
                        ))}
                    </tbody>
                </table>
            )}
        </section>
    );
}

type LinhaCategoriaProps = {
    natureza: Natureza;
    categoria: Categoria;
    editando: EdicaoNome | null;
    processando: boolean;
    onMudarParte(parte: ParteDespesa): void;
    onAlternar(): void;
    onEditar(): void;
    onMudarNome(nome: string): void;
    onSalvarNome(): void;
    onCancelarEdicao(): void;
    onExcluir(): void;
};

function LinhaCategoria({
    natureza, categoria: c, editando, processando,
    onMudarParte, onAlternar, onEditar, onMudarNome, onSalvarNome, onCancelarEdicao, onExcluir,
}: LinhaCategoriaProps) {
    const parte = ROTULOS_PARTE[parteDaDespesa(c.dreGrupo)].titulo;
    const erroId = `erro-nome-${c.id}`;
    const td = "px-1.5 py-2.75 align-middle";

    return (
        <tr className="border-t-2 border-dashed border-divisoria text-sm font-bold">
            <td className={td}>
                {editando ? (
                    <>
                        <input aria-label="Nome da categoria" autoFocus value={editando.nome} disabled={processando}
                            aria-invalid={!!editando.erro || undefined} aria-describedby={editando.erro ? erroId : undefined}
                            onChange={(e) => onMudarNome(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") onSalvarNome();
                                if (e.key === "Escape") onCancelarEdicao();
                            }}
                            className={cn("w-full rounded-[10px] bg-background px-3 py-2 text-sm font-bold outline-none ring-2",
                                editando.erro ? "ring-[#e2543a]" : "ring-lima-forte")} />
                        {editando.erro && <p id={erroId} className="mt-1 text-[12px] font-semibold text-[#c2412d]">{editando.erro}</p>}
                    </>
                ) : (
                    <span title={c.nome} className={cn("block truncate", !c.ativo && "opacity-45")}>{c.nome}</span>
                )}
            </td>
            <td className={td}>
                {natureza === "receita" ? (
                    <span className="text-[12.5px] font-bold text-[#44506a]">Receita bruta</span>
                ) : (
                    <Select value={parteDaDespesa(c.dreGrupo)} onValueChange={(v) => onMudarParte(v as ParteDespesa)} disabled={processando}>
                        <SelectTrigger size="sm" aria-label={`Onde aparece no relatório: ${c.nome}`} title={parte}
                            className="w-full cursor-pointer rounded-full border-0 bg-background px-3 text-[12.5px] font-bold text-[#44506a] shadow-none">
                            <span className="truncate">{parte}</span>
                        </SelectTrigger>
                        <SelectContent position="popper" align="start" className="rounded-2xl">
                            {PARTES_DESPESA.map((p) => (
                                <SelectItem key={p} value={p}>{ROTULOS_PARTE[p].titulo}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                )}
            </td>
            <td className={cn(td, "text-[12.5px] font-semibold text-muted-foreground tabular-nums")}>{usoDaCategoria(c.emUso)}</td>
            <td className={td}>
                <Switch checked={c.ativo} onCheckedChange={onAlternar} disabled={processando} aria-label={`Ativa: ${c.nome}`}
                    className="cursor-pointer px-0.5 data-[size=default]:h-6! data-[size=default]:w-10! data-[state=checked]:bg-lima-forte data-[state=unchecked]:bg-[#c9d1dc] [&>span]:size-4.5! [&>span]:data-[state=checked]:translate-x-4" />
            </td>
            <td className={td}>
                <div className="flex justify-end gap-1.25">
                    {editando ? (
                        <Button type="button" size="sm" onClick={onSalvarNome} disabled={processando}
                            className="h-8 cursor-pointer rounded-full bg-lima px-3 text-[12px] font-extrabold text-[#3f6212] hover:bg-lima/80">
                            <Check aria-hidden className="size-3.75" /> Salvar
                        </Button>
                    ) : (
                        <>
                            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Editar ${c.nome}`} title="Editar"
                                className={botaoIcone} onClick={onEditar} disabled={processando}>
                                <Pencil aria-hidden className="size-3.75" />
                            </Button>
                            <Button type="button" variant="ghost" size="icon-sm" aria-label={`Excluir ${c.nome}`} title="Excluir"
                                className={botaoIcone} onClick={onExcluir} disabled={processando}>
                                <Trash2 aria-hidden className="size-3.75" />
                            </Button>
                        </>
                    )}
                </div>
            </td>
        </tr>
    );
}
