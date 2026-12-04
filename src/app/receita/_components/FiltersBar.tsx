import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Categoria } from "@/lib/hooks/useCategorias";
import type { OrdemLista, ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import { cn } from "@/lib/utils";
import { textosDoTipo } from "@/lib/utils/lancamento";
import type { FiltroStatusLancamento } from "@/lib/hooks/lancamento/useTelaLancamentos";

type FiltersBarProps = {
    busca: string;
    status: FiltroStatusLancamento;
    categoria: string;
    categorias: Categoria[];
    ordem: OrdemLista;
    pageSize: number;
    contagem?: ResumoLancamentos["contagem"];
    verAtrasadas: boolean;
    onBuscaChange(valor: string): void;
    onStatusChange(valor: FiltroStatusLancamento): void;
    onCategoriaChange(valor: string): void;
    onOrdemChange(valor: OrdemLista): void;
    onPageSizeChange(valor: number): void;
    onRemoverAtrasadas(): void;
};

const statusOpcoes = [
    { valor: "todos", rotulo: "Todos", total: "todos" },
    { valor: "pago", rotulo: textosDoTipo("receita").pago, total: "pago" },
    { valor: "pendente", rotulo: "Pendente", total: "pendente" },
    { valor: "cancelado", rotulo: "Cancelado" },
] as const;

const ordemOpcoes: Record<OrdemLista, string> = {
    hoje: "Hoje primeiro",
    novas: "Mais novas primeiro",
    antigas: "Mais antigas primeiro",
};

const estiloSeletor = "max-w-full cursor-pointer rounded-full border-0 bg-background px-3.5 text-[13px] font-semibold text-muted-foreground shadow-none";

export function FiltersBar({
    busca, status, categoria, categorias, ordem, pageSize, contagem, verAtrasadas,
    onBuscaChange, onStatusChange, onCategoriaChange, onOrdemChange, onPageSizeChange, onRemoverAtrasadas,
}: FiltersBarProps) {
    const categoriaSelecionada = categoria === "todas" ? "Todas as categorias" : categoria;

    return (
        <section aria-label="Filtros de receitas" className="flex flex-wrap items-center gap-2 rounded-bloco bg-card px-4.5 py-3.5 ring-1 ring-border">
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
                        {opcao.rotulo}{"total" in opcao && contagem && <> <span className="ml-0.5 opacity-70">{contagem[opcao.total]}</span></>}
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
            {verAtrasadas && (
                <Button type="button" size="sm" className="cursor-pointer rounded-full bg-pendente font-extrabold text-primary hover:bg-atrasada" onClick={onRemoverAtrasadas}>
                    Atrasadas ✕
                </Button>
            )}
        </section>
    );
}
