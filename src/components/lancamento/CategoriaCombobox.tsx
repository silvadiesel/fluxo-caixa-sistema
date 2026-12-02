"use client";

import { useId, useState } from "react";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAuth } from "@/lib/hooks/useAuth";
import { useCategorias } from "@/lib/hooks/useCategorias";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { cn } from "@/lib/utils";
import { semAcento } from "@/lib/utils/lancamento";

type CategoriaComboboxProps = {
    tipo: TipoLancamento;
    value: string;
    onChange(v: string): void;
    id?: string;
    invalido?: boolean;
};

export function CategoriaCombobox({ tipo, value, onChange, id, invalido }: CategoriaComboboxProps) {
    const { user } = useAuth();
    const { categorias } = useCategorias({
        natureza: tipo,
        usuarioId: user?.id,
        incluirInativas: false,
    });
    const [aberto, setAberto] = useState(false);
    const idLista = useId();
    const semCategorias = categorias.length === 0;

    return (
        <Popover open={aberto} onOpenChange={setAberto}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    role="combobox"
                    aria-expanded={aberto}
                    aria-controls={idLista}
                    aria-invalid={invalido || undefined}
                    id={id}
                    className={cn(
                        "flex w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-[14px] bg-background px-3.5 py-3 text-left text-[14.5px] leading-[1.2] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring",
                        !value && "text-muted-foreground",
                        invalido && "ring-2 ring-[#e2543a]",
                    )}
                >
                    <span className="truncate" title={value || undefined}>
                        {value || (semCategorias ? "Nenhuma categoria cadastrada" : "Selecione...")}
                    </span>
                    <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" />
                </button>
            </PopoverTrigger>
            <PopoverContent
                id={idLista}
                align="start"
                className="w-(--radix-popover-trigger-width) min-w-[240px] rounded-2xl border-0 bg-card p-2 shadow-[0_14px_34px_rgba(43,54,72,0.25),0_0_0_1px_#dbe2ea]"
            >
                <Command
                    filter={(nome, busca) => (semAcento(nome).includes(semAcento(busca)) ? 1 : 0)}
                    className="bg-transparent **:data-[slot=command-input-wrapper]:mb-1.5 **:data-[slot=command-input-wrapper]:rounded-[10px] **:data-[slot=command-input-wrapper]:border-0 **:data-[slot=command-input-wrapper]:bg-background"
                >
                    <CommandInput
                        placeholder="Buscar categoria…"
                        className="h-9 text-[13.5px] font-semibold"
                    />
                    <CommandList className="max-h-[176px]">
                        <CommandEmpty className="px-3 py-2.5 text-[13px] text-muted-foreground">
                            {semCategorias
                                ? "Cadastre categorias em Configurações"
                                : "Nenhuma categoria encontrada"}
                        </CommandEmpty>
                        <CommandGroup className="p-0">
                            {categorias.map((categoria) => (
                                <CommandItem
                                    key={categoria.id}
                                    value={categoria.nome}
                                    onSelect={() => {
                                        onChange(categoria.nome);
                                        setAberto(false);
                                    }}
                                    className={cn(
                                        "cursor-pointer rounded-[9px] px-3 py-2 text-[13.5px] font-semibold",
                                        categoria.nome === value &&
                                            "bg-lima font-extrabold data-[selected=true]:bg-lima",
                                    )}
                                >
                                    <span className="truncate" title={categoria.nome}>
                                        {categoria.nome}
                                    </span>
                                    {categoria.nome === value && (
                                        <CheckIcon className="ml-auto text-foreground" />
                                    )}
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}
