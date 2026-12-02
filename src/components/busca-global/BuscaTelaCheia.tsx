"use client";

import { useRef, type ReactNode, type RefObject } from "react";
import { ChevronLeft, Plus, Search, type LucideIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { ICONES_TELA } from "@/components/navegacao/iconesTela";
import { Dialog, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { useBuscaTelaCheia } from "@/lib/hooks/useBuscaTelaCheia";
import { cn } from "@/lib/utils";
import type { IconeOpcao, OpcaoBusca } from "@/lib/utils/opcoesBusca";
import { Destaque } from "./Destaque";

const ICONES: Record<IconeOpcao, LucideIcon> = { ...ICONES_TELA, novo: Plus };

type Props = {
    open: boolean;
    onOpenChange(aberto: boolean): void;
};

export function BuscaTelaCheia({ open, onOpenChange }: Props) {
    const campo = useRef<HTMLInputElement>(null);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogPortal>
                <DialogPrimitive.Content
                    aria-describedby={undefined}
                    // Sem isso o Radix focaria o primeiro botão (Voltar) e o teclado do celular não subiria.
                    onOpenAutoFocus={(e) => {
                        e.preventDefault();
                        campo.current?.focus();
                    }}
                    className="fixed inset-0 z-50 flex flex-col bg-pontilhado text-foreground outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
                >
                    <DialogTitle className="sr-only">Busca global</DialogTitle>
                    <Conteudo campo={campo} fechar={() => onOpenChange(false)} />
                </DialogPrimitive.Content>
            </DialogPortal>
        </Dialog>
    );
}

const tituloCls = "mx-0.5 mt-3.5 mb-2 text-[11px] font-extrabold tracking-[0.07em] text-[#55607a] uppercase";

function Conteudo({ campo, fechar }: { campo: RefObject<HTMLInputElement | null>; fechar(): void }) {
    const b = useBuscaTelaCheia(fechar);

    return (
        <>
            <div className="mx-auto flex w-full max-w-2xl shrink-0 items-center gap-2.5 px-4 pt-[calc(8px+env(safe-area-inset-top))] pb-3">
                <button
                    type="button"
                    aria-label="Voltar"
                    onClick={fechar}
                    className="grid size-10.5 shrink-0 cursor-pointer place-items-center rounded-full bg-card ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <ChevronLeft className="size-5.5" />
                </button>
                <div className="flex h-11.5 min-w-0 flex-1 items-center gap-2 rounded-full bg-card pr-1 pl-3.5 text-muted-foreground ring-2 ring-lima-forte">
                    <Search aria-hidden className="size-5.5 shrink-0" />
                    <input
                        ref={campo}
                        value={b.termo}
                        onChange={(e) => b.mudarTermo(e.target.value)}
                        maxLength={200}
                        aria-label="Buscar em tudo"
                        placeholder="Buscar em tudo…"
                        autoComplete="off"
                        enterKeyHint="search"
                        className="h-full min-w-0 flex-1 bg-transparent text-base font-semibold text-foreground outline-none placeholder:text-muted-foreground"
                    />
                    {b.termo && (
                        <button
                            type="button"
                            aria-label="Limpar busca"
                            // Mantém o foco no campo para o teclado do celular não fechar e abrir de novo.
                            onPointerDown={(e) => e.preventDefault()}
                            onClick={() => {
                                b.limpar();
                                campo.current?.focus();
                            }}
                            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full font-extrabold outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-[calc(24px+env(safe-area-inset-bottom))]">
                {/* No tablet, a mesma largura do conteúdo da tela inicial (640px). */}
                <div className="mx-auto max-w-160">
                    {!b.termoLimpo ? (
                        <>
                            <h3 className={tituloCls}>Buscas rápidas</h3>
                            <div className="flex flex-wrap gap-2">
                                {b.rapidas.map((r) => (
                                    <button
                                        key={r.titulo}
                                        type="button"
                                        onClick={r.escolher}
                                        // O ::before estende a área de toque a 46px sem mudar o tamanho do chip.
                                        className="relative cursor-pointer rounded-full bg-card px-3.5 py-2.25 text-[13.5px] before:absolute before:inset-x-0 before:-inset-y-1 before:content-[''] font-bold ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        {r.titulo}
                                    </button>
                                ))}
                            </div>
                            <h3 className={tituloCls}>Ir para</h3>
                            <Cartao>
                                {b.irPara.map((o) => (
                                    <Linha key={o.valor} opcao={o} termo="" />
                                ))}
                            </Cartao>
                        </>
                    ) : (
                        b.grupos.map((g) => (
                            <section key={g.titulo}>
                                <h3 className={tituloCls}>{g.titulo}</h3>
                                <Cartao>
                                    {g.opcoes.map((o) => (
                                        <Linha key={o.valor} opcao={o} termo={b.termoLimpo} />
                                    ))}
                                </Cartao>
                            </section>
                        ))
                    )}
                    {/* Anuncia ao leitor de tela as contagens ou a falta de resultado a cada resposta. */}
                    <div aria-live="polite">
                        {b.termoLimpo && b.grupos.length > 0 && (
                            <p className="sr-only">{b.grupos.map((g) => g.titulo).join("; ")}</p>
                        )}
                        {b.falhou && (
                            <p className="pt-4 text-center text-sm font-semibold text-muted-foreground">
                                Não foi possível buscar agora.
                            </p>
                        )}
                        {b.nadaEncontrado && (
                            <p className="px-5 py-12.5 text-center font-semibold text-muted-foreground">
                                {`Nada encontrado para «${b.termoLimpo}».`}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

function Cartao({ children }: { children: ReactNode }) {
    return <div className="mb-3 rounded-3xl bg-card px-4 py-1 ring-1 ring-border">{children}</div>;
}

function Linha({ opcao, termo }: { opcao: OpcaoBusca; termo: string }) {
    const Icone = ICONES[opcao.icone];
    return (
        <button
            type="button"
            onClick={opcao.escolher}
            className="flex w-full cursor-pointer items-center gap-2.5 border-t border-[#e3e8ee] py-2.75 text-left outline-none first:border-t-0 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        >
            <span
                aria-hidden
                className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-[12px]",
                    opcao.tipo === "receita" && "bg-lima",
                    opcao.tipo === "despesa" && "bg-coral",
                    !opcao.tipo && "bg-divisoria",
                )}
            >
                <Icone className="size-4.5" />
            </span>
            <span className="min-w-0 flex-1">
                <b className="block truncate text-[14.5px] font-bold" title={opcao.titulo}>
                    {opcao.destacar ? <Destaque texto={opcao.titulo} termo={termo} /> : opcao.titulo}
                </b>
                {opcao.detalhe && (
                    <span className="block truncate text-xs font-semibold text-muted-foreground" title={opcao.detalhe}>
                        {opcao.detalhe}
                    </span>
                )}
            </span>
            {opcao.dinheiro && (
                <span className="font-titulo text-[14.5px] font-extrabold whitespace-nowrap tabular-nums">
                    {opcao.dinheiro}
                </span>
            )}
        </button>
    );
}
