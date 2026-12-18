import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Categoria } from "@/lib/hooks/useCategorias";
import type { OrdemLista } from "@/lib/types/lancamentoLista.types";
import { cn } from "@/lib/utils";
import type { FiltroStatusLancamento } from "@/lib/hooks/lancamento/useTelaLancamentos";

type FiltersBarProps = {
    rotulo: string;
    busca: string;
    status: FiltroStatusLancamento;
    categoria: string;
    categorias: Categoria[];
    ordem: OrdemLista;
    pageSize: number;
    statusOpcoes: { valor: FiltroStatusLancamento; rotulo: string; quantidade?: number }[];
    rotuloFiltroAtraso: string;
    classeFiltroAtraso: string;
    verAtrasadas: boolean;
    onBuscaChange(valor: string): void;
    onStatusChange(valor: FiltroStatusLancamento): void;
    onCategoriaChange(valor: string): void;
    onOrdemChange(valor: OrdemLista): void;
    onPageSizeChange(valor: number): void;
    onRemoverAtrasadas(): void;
};

const ordemOpcoes: Record<OrdemLista, string> = {
    hoje: "Hoje primeiro",
    novas: "Mais novas primeiro",
    antigas: "Mais antigas primeiro",
};

const estiloSeletor = "max-w-full cursor-pointer rounded-full border-0 bg-background px-3.5 text-[13px] font-semibold text-muted-foreground shadow-none";

export function FiltersBar({
    rotulo, busca, status, categoria, categorias, ordem, pageSize, statusOpcoes,
    rotuloFiltroAtraso, classeFiltroAtraso, verAtrasadas,
    onBuscaChange, onStatusChange, onCategoriaChange, onOrdemChange, onPageSizeChange, onRemoverAtrasadas,
}: FiltersBarProps) {
    const categoriaSelecionada = categoria === "todas" ? "Todas as categorias" : categoria;

    return (
        <section aria-label={rotulo} className="flex flex-wrap items-center gap-2 rounded-bloco bg-card px-4.5 py-3.5 ring-1 ring-border">
            <div className="relative min-w-0 basis-full xl:flex-[1_1_12rem]">
                <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground" />
                <Input type="search" aria-label="Buscar por descrição ou observação" placeholder="Buscar por descrição ou observação…"
                    value={busca} maxLength={200} onChange={(event) => onBuscaChange(event.target.value)}
                    className="rounded-full border-0 bg-background pr-3.5 pl-10 text-[13px] font-semibold shadow-none md:text-[13px]"
                />
            </div>
            <div role="group" aria-label="Status" className="flex flex-wrap gap-1 rounded-full bg-background p-1">
                {statusOpcoes.map((opcao) => (
                    <button type="button" key={opcao.valor} aria-pressed={status === opcao.valor}
                        onClick={() => onStatusChange(opcao.valor)}
                        className={cn("cursor-pointer rounded-full px-2.5 py-1.5 text-[12.5px] font-extrabold whitespace-nowrap text-muted-foreground hover:bg-border",
                            status === opcao.valor && "bg-primary text-primary-foreground hover:bg-primary/90")}
                    >
                        {opcao.rotulo}{opcao.quantidade !== undefined && <> <span className="ml-0.5 opacity-70">{opcao.quantidade}</span></>}
                    </button>
                ))}
            </div>
            <Select value={categoria} onValueChange={onCategoriaChange}>
                <SelectTrigger aria-label="Categoria" title={categoriaSelecionada} className={cn(estiloSeletor, "max-w-48")}>
                    <SelectValue><span className="truncate">{categoriaSelecionada}</span></SelectValue>
                </SelectTrigger>
                <SelectContent position="popper" align="start" className="max-w-72 rounded-2xl">
                    <SelectItem value="todas">Todas as categorias</SelectItem>
                    {categorias.map(({ id, nome }) => (
                        <SelectItem key={id} value={nome} title={nome}><span className="truncate">{nome}</span></SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Select value={ordem} onValueChange={(valor: OrdemLista) => onOrdemChange(valor)}>
                <SelectTrigger aria-label="Ordem" className={estiloSeletor}>
                    <span className="flex items-center gap-1">Ordem: <b className="text-foreground"><SelectValue /></b></span>
                </SelectTrigger>
                <SelectContent position="popper" align="start" className="rounded-2xl">
                    {Object.entries(ordemOpcoes).map(([valor, rotulo]) => (
                        <SelectItem key={valor} value={valor}>{rotulo}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Select value={String(pageSize)} onValueChange={(valor) => onPageSizeChange(Number(valor))}>
                <SelectTrigger aria-label="Itens por página" className={estiloSeletor}>
                    <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper" align="start" className="rounded-2xl">
                    {[5, 10, 20, 50].map((quantidade) => (
                        <SelectItem key={quantidade} value={String(quantidade)}>{quantidade} por página</SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {categoria !== "todas" && (
                <Button type="button" size="sm" title={categoria} onClick={() => onCategoriaChange("todas")}
                    className={cn("max-w-56 cursor-pointer rounded-full font-extrabold", classeFiltroAtraso)}>
                    <span className="truncate">{categoria}</span> ✕
                </Button>
            )}
            {verAtrasadas && (
                <Button type="button" size="sm" className={cn("cursor-pointer rounded-full font-extrabold", classeFiltroAtraso)} onClick={onRemoverAtrasadas}>
                    {rotuloFiltroAtraso}
                </Button>
            )}
        </section>
    );
}
