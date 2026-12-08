"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Trash2 } from "lucide-react";
import { Folha, botaoFolhaCls } from "@/components/lancamento/Folha";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { usoDaCategoria } from "../../textosCategoria";
import type { FormEdicaoCategoria, FormNovaCategoria, Natureza } from "../../useTelaConfiguracao";
import { SeletorParte } from "../SeletorParte";
import { interruptorCls } from "./CategoriasCelular";

const rotuloCls = "mb-1.5 block text-[11px] font-extrabold tracking-[0.07em] text-[#55607a] uppercase";
const notaCls = "rounded-2xl bg-background px-3.5 py-3 text-[13px] leading-[1.45] font-semibold text-[#55607a]";
const botaoCls = cn(botaoFolhaCls, "disabled:cursor-default disabled:opacity-50");
const escuroCls = "bg-primary text-primary-foreground";
const TIPOS: [Natureza, string][] = [["despesa", "Despesa"], ["receita", "Receita"]];

type FolhaNovaCategoriaProps = {
    form: FormNovaCategoria | null;
    onMudar(mudanca: Partial<Pick<FormNovaCategoria, "natureza" | "nome" | "parte">>): void;
    onFechar(): void;
    onAdicionar(): void;
};

export function FolhaNovaCategoria({ form, onMudar, onFechar, onAdicionar }: FolhaNovaCategoriaProps) {
    const id = useId();
    if (!form) return null;

    return (
        <Folha open onOpenChange={(aberta) => { if (!aberta) onFechar(); }} titulo="Nova categoria">
            <FormFolha onEnviar={onAdicionar} enviando={form.enviando}>
                <div className="mb-3.5">
                    <span id={`${id}-tipo`} className={rotuloCls}>Tipo</span>
                    <div role="group" aria-labelledby={`${id}-tipo`} className="flex rounded-full bg-divisoria p-1">
                        {TIPOS.map(([valor, nome]) => (
                            <button key={valor} type="button" aria-pressed={form.natureza === valor} onClick={() => onMudar({ natureza: valor })}
                                className="min-h-10 flex-1 cursor-pointer rounded-full text-[13.5px] font-extrabold text-[#55607a] outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                                {nome}
                            </button>
                        ))}
                    </div>
                </div>
                <CampoNome rotulo="Nome *" valor={form.nome} erro={form.erroNome} exemplo="Ex: Pix, Fornecedores..." autoFocus enviando={form.enviando}
                    onMudar={(nome) => onMudar({ nome })} />
                <ParteOuNota natureza={form.natureza} parte={form.parte} onMudar={(parte) => onMudar({ parte })}
                    dica="Define em que parte do DRE os lançamentos desta categoria entram. Dá para mudar depois." />
            </FormFolha>
            <div className="mt-4 flex gap-2.5">
                <button type="button" className={botaoCls} disabled={form.enviando} onClick={onFechar}>Cancelar</button>
                <button type="button" className={cn(botaoCls, escuroCls, "flex-[1.4]")} disabled={form.enviando} onClick={onAdicionar}>
                    Adicionar categoria
                </button>
            </div>
        </Folha>
    );
}

type FolhaEditarCategoriaProps = {
    form: FormEdicaoCategoria | null;
    onMudar(mudanca: Partial<Pick<FormEdicaoCategoria, "nome" | "parte" | "ativo">>): void;
    onFechar(): void;
    onSalvar(): void;
    onExcluir(): void;
};

export function FolhaEditarCategoria({ form, onMudar, onFechar, onSalvar, onExcluir }: FolhaEditarCategoriaProps) {
    const id = useId();
    if (!form) return null;
    const linhaCls = "flex items-center justify-between gap-3 border-t border-[#e3e8ee] py-2.75 text-sm font-bold";

    return (
        <Folha open onOpenChange={(aberta) => { if (!aberta) onFechar(); }} titulo="Editar categoria">
            <FormFolha onEnviar={onSalvar} enviando={form.enviando}>
                <CampoNome rotulo="Nome" valor={form.nome} erro={form.erroNome} enviando={form.enviando} onMudar={(nome) => onMudar({ nome })} />
                <ParteOuNota natureza={form.natureza} parte={form.parte} onMudar={(parte) => onMudar({ parte })} />
                <div className={cn(linhaCls, "mt-3.5")}>
                    <span id={`${id}-ativa`} className="font-semibold text-muted-foreground">Ativa</span>
                    <Switch checked={form.ativo} onCheckedChange={(ativo) => onMudar({ ativo })} aria-labelledby={`${id}-ativa`}
                        className={interruptorCls} />
                </div>
                <div className={linhaCls}>
                    <span className="font-semibold text-muted-foreground">Em uso</span>
                    <span className="tabular-nums">{usoDaCategoria(form.categoria.emUso)}</span>
                </div>
            </FormFolha>
            <div className="mt-3.5 flex gap-2">
                <button type="button" aria-label="Excluir categoria" title="Excluir" className={cn(botaoCls, "flex-none px-4 text-[#c8401f]")}
                    disabled={form.enviando} onClick={onExcluir}>
                    <Trash2 aria-hidden className="size-4.5" />
                </button>
                <button type="button" className={botaoCls} disabled={form.enviando} onClick={onFechar}>Cancelar</button>
                <button type="button" className={cn(botaoCls, escuroCls, "flex-[1.5]")} disabled={form.enviando} onClick={onSalvar}>
                    Salvar
                </button>
            </div>
        </Folha>
    );
}

/**
 * Área que rola dentro da folha; Enter no campo envia. Os botões ficam fora, fixos no pé da folha.
 * Enquanto salva, os campos travam: o que fosse digitado agora se perderia ao fechar.
 */
function FormFolha({ onEnviar, enviando, children }: { onEnviar(): void; enviando: boolean; children: ReactNode }) {
    return (
        <form noValidate className="-mx-1 min-h-0 flex-1 overflow-y-auto px-1 pt-0.5" onSubmit={(e) => { e.preventDefault(); onEnviar(); }}>
            <fieldset disabled={enviando} className="min-w-0">{children}</fieldset>
        </form>
    );
}

type CampoNomeProps = {
    rotulo: string;
    valor: string;
    erro?: string;
    exemplo?: string;
    autoFocus?: boolean;
    enviando: boolean;
    onMudar(nome: string): void;
};

function CampoNome({ rotulo, valor, erro, exemplo, autoFocus, enviando, onMudar }: CampoNomeProps) {
    const id = useId();
    // O fieldset travado tira o foco do campo; se o envio falha e a folha fica, o foco volta ao nome.
    const ref = useRef<HTMLInputElement>(null);
    const enviou = useRef(false);
    useEffect(() => {
        if (enviando) enviou.current = true;
        else if (enviou.current) {
            enviou.current = false;
            ref.current?.focus();
        }
    }, [enviando]);
    return (
        <div className="mb-3.5">
            <label htmlFor={id} className={rotuloCls}>{rotulo}</label>
            <input ref={ref} id={id} autoComplete="off" autoFocus={autoFocus} placeholder={exemplo} value={valor}
                onChange={(e) => onMudar(e.target.value)}
                aria-invalid={!!erro || undefined} aria-describedby={erro ? `${id}-erro` : undefined}
                className={cn("w-full min-w-0 rounded-[14px] bg-background px-3.5 py-3.25 text-[15px] font-semibold outline-none placeholder:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-lima-forte",
                    erro && "ring-2 ring-[#e2543a]")} />
            {erro && <p id={`${id}-erro`} className="mt-1 text-[12px] font-semibold text-[#c2412d]">{erro}</p>}
        </div>
    );
}

type ParteOuNotaProps = {
    natureza: Natureza;
    parte: FormNovaCategoria["parte"];
    dica?: string;
    onMudar(parte: FormNovaCategoria["parte"]): void;
};

function ParteOuNota({ natureza, parte, dica, onMudar }: ParteOuNotaProps) {
    const id = useId();
    if (natureza === "receita") return <p className={notaCls}>Categorias de receita entram sempre em Receita bruta.</p>;
    return (
        <div>
            <span id={id} className={rotuloCls}>Onde aparece no relatório</span>
            <SeletorParte variante="lista" rotuloId={id} valor={parte} onChange={onMudar} />
            {dica && <p className={cn(notaCls, "mt-2.5")}>{dica}</p>}
        </div>
    );
}
