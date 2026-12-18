"use client";

import { Command as CommandPrimitive } from "cmdk";
import { Plus, Search, type LucideIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { ICONES_TELA } from "@/components/navegacao/iconesTela";
import { Dialog, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { usePaletaBusca } from "@/lib/hooks/usePaletaBusca";
import type { IconeOpcao, OpcaoBusca } from "@/lib/utils/opcoesBusca";
import { cn } from "@/lib/utils";
import { Destaque } from "./Destaque";
import { Tecla } from "./Tecla";

const ICONES: Record<IconeOpcao, LucideIcon> = { ...ICONES_TELA, novo: Plus };

type Props = {
    open: boolean;
    onOpenChange(aberto: boolean): void;
};

// Montado com o Dialog do Radix e o cmdk em vez do CommandDialog do shadcn: o CommandDialog
// não deixa trocar o fundo preto pela tinta desfocada nem as classes dos grupos.
export function BuscaDialog({ open, onOpenChange }: Props) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogPortal>
                <DialogOverlay className="bg-primary/30 backdrop-blur-[3px]" />
                <DialogPrimitive.Content
                    aria-describedby={undefined}
                    className="fixed top-24 left-1/2 z-50 flex max-h-[calc(var(--altura-tela)-130px)] w-160 max-w-[calc(100%-2rem)] -translate-x-1/2 flex-col overflow-hidden rounded-bloco bg-card text-foreground shadow-[0_30px_70px_rgba(43,54,72,0.35)] outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
                >
                    <DialogTitle className="sr-only">Busca global</DialogTitle>
                    <Paleta fechar={() => onOpenChange(false)} />
                </DialogPrimitive.Content>
            </DialogPortal>
        </Dialog>
    );
}

function Paleta({ fechar }: { fechar(): void }) {
    const p = usePaletaBusca(fechar);

    return (
        <CommandPrimitive
            shouldFilter={false}
            loop
            value={p.selecionado}
            onValueChange={p.selecionar}
            className="flex min-h-0 flex-1 flex-col"
        >
            <div className="flex items-center gap-3 border-b-2 border-dashed border-divisoria px-5.5 py-4.5">
                <Search aria-hidden className="size-5.5 shrink-0 text-muted-foreground" />
                <CommandPrimitive.Input
                    value={p.termo}
                    onValueChange={p.mudarTermo}
                    maxLength={200}
                    placeholder="Buscar receitas, despesas, páginas e ações…"
                    className="min-w-0 flex-1 bg-transparent font-titulo text-[19px] font-bold outline-none placeholder:text-[#9aa4b3]"
                />
                <Tecla>Esc</Tecla>
            </div>

            <CommandPrimitive.List className="min-h-0 flex-1 overflow-y-auto">
                {p.falhou && (
                    <p className="px-5.5 pt-4 text-sm font-semibold text-muted-foreground">
                        Não foi possível buscar agora.
                    </p>
                )}
                {p.grupos.map((grupo) => (
                    <CommandPrimitive.Group
                        key={grupo.titulo}
                        className="px-3 pt-2.5 pb-1"
                        heading={
                            <span className="block px-2.5 py-1.5 text-[11.5px] font-extrabold tracking-[0.07em] uppercase opacity-70">
                                {grupo.titulo}
                            </span>
                        }
                    >
                        {grupo.opcoes.map((opcao) => (
                            <Opcao key={opcao.valor} opcao={opcao} termo={p.termoLimpo} />
                        ))}
                    </CommandPrimitive.Group>
                ))}
                {p.nadaEncontrado && (
                    <p className="px-5.5 py-8.5 text-center text-sm font-semibold text-muted-foreground">
                        {`Nada encontrado para «${p.termoLimpo}».`}
                    </p>
                )}
            </CommandPrimitive.List>

            <div className="mt-1.5 flex gap-4 border-t-2 border-dashed border-divisoria px-5.5 py-3 text-xs font-semibold text-muted-foreground">
                <span>
                    <Tecla className="mr-1">↑↓</Tecla>navegar
                </span>
                <span>
                    <Tecla className="mr-1">Enter</Tecla>abrir
                </span>
                <span>
                    <Tecla className="mr-1">Esc</Tecla>fechar
                </span>
            </div>
        </CommandPrimitive>
    );
}

function Opcao({ opcao, termo }: { opcao: OpcaoBusca; termo: string }) {
    const Icone = ICONES[opcao.icone];
    return (
        <CommandPrimitive.Item
            value={opcao.valor}
            onSelect={opcao.escolher}
            className="group flex cursor-pointer items-center gap-3 rounded-2xl px-2.5 py-2.25 text-sm font-bold data-[selected=true]:bg-lima"
        >
            <span
                aria-hidden
                className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-[12px]",
                    opcao.tipo === "receita" && "bg-lima",
                    opcao.tipo === "despesa" && "bg-coral",
                    !opcao.tipo && "bg-background group-data-[selected=true]:bg-white/62",
                )}
            >
                <Icone className="size-4.5" />
            </span>
            <span className="min-w-0 flex-1">
                <span className="block truncate" title={opcao.titulo}>
                    {opcao.destacar ? <Destaque texto={opcao.titulo} termo={termo} /> : opcao.titulo}
                </span>
                {opcao.detalhe && (
                    <small className="block truncate text-xs font-medium opacity-62" title={opcao.detalhe}>
                        {opcao.detalhe}
                    </small>
                )}
            </span>
            {opcao.dinheiro && (
                <span className="ml-auto font-titulo text-[15px] font-extrabold whitespace-nowrap tabular-nums">
                    {opcao.dinheiro}
                </span>
            )}
        </CommandPrimitive.Item>
    );
}
