"use client";

import { useState } from "react";
import { CheckIcon, SearchIcon } from "lucide-react";
import { useAuth } from "@/lib/hooks/useAuth";
import { useCategorias } from "@/lib/hooks/useCategorias";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import { semAcento } from "@/lib/utils/lancamento";
import { Folha, botaoFolhaCls } from "./Folha";

type FolhaCategoriaProps = {
    tipo: TipoLancamento;
    value: string;
    onChange(v: string): void;
    open: boolean;
    onOpenChange(v: boolean): void;
};

export function FolhaCategoria({ tipo, value, onChange, open, onOpenChange }: FolhaCategoriaProps) {
    const { user } = useAuth();
    const { categorias } = useCategorias({
        natureza: tipo,
        usuarioId: user?.id,
        incluirInativas: false,
    });
    const [busca, setBusca] = useState("");
    const visiveis = categorias.filter((c) => semAcento(c.nome).includes(semAcento(busca)));

    const mudarAberto = (v: boolean) => {
        if (!v) setBusca("");
        onOpenChange(v);
    };

    return (
        <Folha open={open} onOpenChange={mudarAberto} titulo="Categoria">
            <label className="mb-2.5 flex h-[46px] shrink-0 items-center gap-2 rounded-full bg-background px-3.5 text-muted-foreground shadow-[0_0_0_1px_#dbe2ea] focus-within:ring-2 focus-within:ring-ring">
                <SearchIcon className="size-[18px] shrink-0" />
                <input
                    aria-label="Buscar categoria"
                    placeholder="Buscar categoria…"
                    autoComplete="off"
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    className="min-w-0 flex-1 bg-transparent text-[14.5px] font-semibold text-foreground outline-none placeholder:text-muted-foreground"
                />
            </label>
            <div role="listbox" aria-label="Categorias" className="min-h-0 flex-1 overflow-y-auto">
                {visiveis.map((categoria) => {
                    const escolhida = categoria.nome === value;
                    return (
                        <button
                            key={categoria.id}
                            type="button"
                            role="option"
                            aria-selected={escolhida}
                            onClick={() => {
                                onChange(categoria.nome);
                                mudarAberto(false);
                            }}
                            className="flex min-h-[52px] w-full cursor-pointer items-center gap-2.5 border-t border-[#e3e8ee] py-[11px] text-left outline-none first:border-t-0 focus-visible:bg-background"
                        >
                            <span className="min-w-0 flex-1 truncate text-[14.5px] font-bold" title={categoria.nome}>
                                {categoria.nome}
                            </span>
                            {escolhida && (
                                <span className="grid size-[30px] shrink-0 place-items-center rounded-full bg-lima-forte">
                                    <CheckIcon className="size-[17px] stroke-3" />
                                </span>
                            )}
                        </button>
                    );
                })}
                {visiveis.length === 0 && (
                    <p className="py-[18px] text-center font-semibold text-muted-foreground">
                        {categorias.length === 0
                            ? "Cadastre categorias em Configurações"
                            : "Nenhuma categoria encontrada."}
                    </p>
                )}
            </div>
            <div className="mt-3 flex shrink-0">
                <button type="button" onClick={() => mudarAberto(false)} className={botaoFolhaCls}>
                    Cancelar
                </button>
            </div>
        </Folha>
    );
}
