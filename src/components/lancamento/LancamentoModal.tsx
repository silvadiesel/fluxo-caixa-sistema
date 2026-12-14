"use client";

import { useId, type ReactNode } from "react";
import { XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogDescription,
    DialogOverlay,
    DialogPortal,
    DialogTitle,
} from "@/components/ui/dialog";
import type { Lancamento, StatusLancamento, TipoLancamento } from "@/lib/types/lancamento.types";
import type { ModeloLancamento } from "@/lib/types/dicas.types";
import { cn } from "@/lib/utils";
import { textosDoTipo } from "@/lib/utils/lancamento";
import { CampoData } from "./CampoData";
import { CategoriaCombobox } from "./CategoriaCombobox";
import { useLancamentoForm } from "@/lib/hooks/useLancamentoForm";

type LancamentoModalProps = {
    tipo: TipoLancamento;
    lancamento?: Lancamento;
    dataInicial?: string;
    modelo?: ModeloLancamento;
    open: boolean;
    onOpenChange(v: boolean): void;
    onSalvo(): void;
};

export function LancamentoModal({
    tipo,
    lancamento,
    dataInicial,
    modelo,
    open,
    onOpenChange,
    onSalvo,
}: LancamentoModalProps) {
    const f = useLancamentoForm({
        tipo,
        lancamento,
        dataInicial,
        modelo,
        onSalvo: () => {
            onOpenChange(false);
            onSalvo();
        },
    });

    // Fechar no meio do envio deixaria o envio órfão: o onSalvo dele fecharia o próximo modal aberto.
    const mudarAberto = (v: boolean) => {
        if (!v && f.enviando) return;
        onOpenChange(v);
    };

    return (
        <Dialog open={open} onOpenChange={mudarAberto}>
            <DialogPortal>
                {/* Mesma sobreposição do ConfirmModal: tinta translúcida com desfoque no lugar do preto do shadcn. */}
                <DialogOverlay className="bg-primary/30 backdrop-blur-[3px]" />
                <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 flex max-h-[calc(var(--altura-tela)-40px)] w-135 max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-[28px] bg-card px-7 pt-6.5 pb-5.5 text-foreground shadow-[0_30px_70px_rgba(43,54,72,0.35)] outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
                    <Formulario tipo={tipo} f={f} />
                </DialogPrimitive.Content>
            </DialogPortal>
        </Dialog>
    );
}

const rotuloCls =
    "mb-1.5 flex items-center gap-2 text-[11.5px] font-extrabold tracking-[0.07em] text-[#55607a] uppercase";
const campoCls =
    "w-full min-w-0 rounded-[14px] bg-background px-3.5 py-3 text-[14.5px] leading-[1.2] font-semibold text-foreground outline-none placeholder:text-muted-foreground placeholder:font-medium";
const chipCls =
    "relative cursor-pointer rounded-full px-3.25 py-1.75 text-[13px] font-bold text-[#55607a] shadow-[inset_0_0_0_1.5px_#cfd7e2] before:absolute before:inset-x-0 before:-inset-y-1.25 before:content-[''] aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:shadow-none disabled:cursor-not-allowed disabled:opacity-50";

function Campo({
    rotulo,
    htmlFor,
    erro,
    children,
}: {
    rotulo: string;
    htmlFor: string;
    erro?: string;
    children: ReactNode;
}) {
    return (
        <div className="mb-4.5 min-w-0">
            <label htmlFor={htmlFor} className={rotuloCls}>
                {rotulo}
            </label>
            {children}
            {erro && <p className="mt-1 text-[12px] font-semibold text-[#c2412d]">{erro}</p>}
        </div>
    );
}

function Formulario({
    tipo,
    f,
}: {
    tipo: TipoLancamento;
    f: ReturnType<typeof useLancamentoForm>;
}) {
    const t = textosDoTipo(tipo);
    const id = useId();
    const foco = tipo === "receita" ? "focus-visible:ring-lima-forte" : "focus-visible:ring-coral-forte";
    const erroCls = "ring-2 ring-[#e2543a]";
    const opcoesStatus: [StatusLancamento, string][] = [
        ["pago", t.pago],
        ["pendente", "Pendente"],
        ["cancelado", "Cancelado"],
    ];

    return (
        <>
            <div className="flex items-center gap-2.5">
                <DialogTitle className="font-titulo text-2xl leading-tight font-extrabold tracking-[-0.02em]">
                    {f.editando ? t.editar : t.novo}
                </DialogTitle>
                <DialogClose
                    aria-label="Fechar"
                    disabled={f.enviando}
                    className="relative ml-auto grid size-8 shrink-0 cursor-pointer place-items-center rounded-full bg-background text-[#55607a] outline-none before:absolute before:-inset-1.5 before:content-[''] focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <XIcon className="size-3.75" />
                </DialogClose>
            </div>
            <DialogDescription className="mt-0.5 mb-4 text-[13px] font-medium text-muted-foreground">
                {f.editando
                    ? `Edite as informações da ${tipo} abaixo.`
                    : `Preencha as informações para adicionar uma nova ${tipo}.`}
            </DialogDescription>

            <form
                noValidate
                onSubmit={(e) => {
                    e.preventDefault();
                    void f.salvar();
                }}
                className="flex min-h-0 flex-1 flex-col"
            >
                {/* Só rola se a janela for baixa demais; no caso comum quem rola é a lista de parcelas.
                    Abaixo de 900px de altura o modal com parcelas (~850px) não cabe: aí a lista perde a rolagem
                    própria e rola junto com o corpo, senão sobraria uma parcela visível entre duas rolagens. */}
                <div className="-mx-1 -my-1 min-h-0 flex-1 overflow-y-auto px-1 py-1">
                    <Campo rotulo="Valor *" htmlFor={`${id}-valor`} erro={f.erros.valor}>
                        <div
                            className={cn(
                                "flex items-baseline gap-2 rounded-[20px] px-4.5 py-3.5",
                                tipo === "receita" ? "bg-lima" : "bg-coral",
                                f.erros.valor && erroCls,
                            )}
                        >
                            <span className="font-titulo text-[22px] font-extrabold">R$</span>
                            <input
                                id={`${id}-valor`}
                                inputMode="decimal"
                                autoComplete="off"
                                autoFocus
                                placeholder="0,00"
                                value={f.valor}
                                onChange={(e) => f.setValor(e.target.value)}
                                aria-invalid={!!f.erros.valor || undefined}
                                className="w-full min-w-0 flex-1 bg-transparent font-titulo text-[42px] leading-none font-extrabold tracking-[-0.04em] tabular-nums outline-none placeholder:text-foreground/30"
                            />
                        </div>
                    </Campo>

                    <Campo rotulo="Descrição *" htmlFor={`${id}-descricao`} erro={f.erros.descricao}>
                        <input
                            id={`${id}-descricao`}
                            autoComplete="off"
                            placeholder={t.exemploDescricao}
                            value={f.descricao}
                            onChange={(e) => f.setDescricao(e.target.value)}
                            aria-invalid={!!f.erros.descricao || undefined}
                            className={cn(campoCls, "focus-visible:ring-2", foco, f.erros.descricao && erroCls)}
                        />
                    </Campo>

                    <div className="grid grid-cols-2 gap-4">
                        <Campo rotulo="Categoria *" htmlFor={`${id}-categoria`} erro={f.erros.categoria}>
                            <CategoriaCombobox
                                id={`${id}-categoria`}
                                tipo={tipo}
                                value={f.categoria}
                                onChange={f.setCategoria}
                                invalido={!!f.erros.categoria}
                            />
                        </Campo>
                        <Campo rotulo="Data *" htmlFor={`${id}-data`} erro={f.erros.data}>
                            <CampoData id={`${id}-data`} rotulo="Data *" value={f.data} onChange={f.setData} />
                        </Campo>
                    </div>

                    <div className="mb-4.5">
                        <span id={`${id}-status`} className={rotuloCls}>
                            Status
                        </span>
                        <div
                            role="group"
                            aria-labelledby={`${id}-status`}
                            className="flex gap-1 rounded-[14px] bg-background p-1"
                        >
                            {opcoesStatus.map(([valor, rotulo]) => (
                                <button
                                    key={valor}
                                    type="button"
                                    aria-pressed={f.status === valor}
                                    onClick={() => f.setStatus(valor)}
                                    className="relative flex-1 cursor-pointer rounded-[11px] py-2.25 text-[13px] font-extrabold text-muted-foreground outline-none before:absolute before:inset-x-0 before:-inset-y-1 before:content-[''] focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-[0_2px_6px_rgba(43,54,72,0.12)]"
                                >
                                    {rotulo}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="-mt-0.5 mb-1 flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            aria-pressed={f.observacaoAberta}
                            onClick={f.abrirObservacao}
                            className={chipCls}
                        >
                            + Observação
                        </button>
                        {!f.editando && (
                            <>
                                <button
                                    type="button"
                                    aria-pressed={f.parcelas.ativo}
                                    disabled={!f.podeParcelar && !f.parcelas.ativo}
                                    onClick={f.parcelas.alternar}
                                    className={chipCls}
                                >
                                    + Parcelar
                                </button>
                                {!f.podeParcelar && !f.parcelas.ativo && (
                                    <span className="text-[12px] font-semibold text-muted-foreground">
                                        Preencha todos os campos obrigatórios para parcelar
                                    </span>
                                )}
                            </>
                        )}
                    </div>

                    {f.observacaoAberta && (
                        <div className="mt-3.5">
                            <label htmlFor={`${id}-obs`} className={rotuloCls}>
                                Observações
                            </label>
                            <textarea
                                id={`${id}-obs`}
                                placeholder={t.exemploObservacao}
                                value={f.observacoes}
                                onChange={(e) => f.setObservacoes(e.target.value)}
                                className={cn(campoCls, "h-16.5 resize-none focus-visible:ring-2", foco)}
                            />
                        </div>
                    )}

                    {f.parcelas.ativo && (
                        <div className="mt-3.5">
                            <div className="mb-1.5 flex flex-wrap items-center gap-2.5 text-[13px] font-bold">
                                <label htmlFor={`${id}-num`}>Número de parcelas *</label>
                                <input
                                    id={`${id}-num`}
                                    type="number"
                                    min={1}
                                    max={60}
                                    value={f.parcelas.numero}
                                    onChange={(e) => f.parcelas.definirNumero(e.target.value)}
                                    className={cn(campoCls, "w-18.5 px-3 py-2 focus-visible:ring-2", foco)}
                                />
                            </div>
                            <div
                                aria-hidden
                                className="flex gap-2 pt-1.5 pb-0.5 text-[11px] font-extrabold tracking-[0.06em] text-muted-foreground uppercase"
                            >
                                <span className="w-8.5 shrink-0" />
                                <span className="flex-[1.2]">Data (editável)</span>
                                <span className="flex-1 text-right">Valor (editável)</span>
                            </div>
                            <ul className="[@media(min-height:900px)]:max-h-47.5 [@media(min-height:900px)]:overflow-y-auto">
                                {f.parcelas.lista.map((parcela, i) => (
                                    <li
                                        key={parcela.numero}
                                        className="flex items-center gap-2 border-t-2 border-dashed border-divisoria py-1.5"
                                    >
                                        <b className="w-8.5 shrink-0 font-titulo text-[13px] font-extrabold tabular-nums">
                                            {parcela.numero}/{f.parcelas.lista.length}
                                        </b>
                                        <CampoData
                                            rotulo={`Data da parcela ${parcela.numero}`}
                                            value={parcela.data}
                                            onChange={(v) => f.parcelas.atualizar(i, "data", v)}
                                            className="min-w-0 flex-[1.2] px-2.5 py-2 text-[13.5px]"
                                        />
                                        <input
                                            aria-label={`Valor da parcela ${parcela.numero}`}
                                            inputMode="decimal"
                                            autoComplete="off"
                                            value={parcela.valor}
                                            onChange={(e) => f.parcelas.atualizar(i, "valor", e.target.value)}
                                            className={cn(
                                                campoCls,
                                                "flex-1 px-2.5 py-2 text-right font-titulo text-[13.5px] font-extrabold tabular-nums focus-visible:ring-2",
                                                foco,
                                            )}
                                        />
                                    </li>
                                ))}
                            </ul>
                            {f.erros.parcelas && (
                                <p className="mt-1 text-[12px] font-semibold text-[#c2412d]">{f.erros.parcelas}</p>
                            )}
                        </div>
                    )}
                </div>

                <div className="mt-5 flex items-center gap-2">
                    <DialogClose asChild>
                        <Button
                            type="button"
                            variant="ghost"
                            disabled={f.enviando}
                            className="mr-auto h-auto rounded-full px-4.25 py-2.75 text-[13.5px] font-extrabold text-muted-foreground"
                        >
                            Cancelar
                        </Button>
                    </DialogClose>
                    <Button
                        type="submit"
                        disabled={f.enviando}
                        className="h-auto rounded-full px-4.25 py-2.75 text-[13.5px] font-extrabold"
                    >
                        {f.editando ? "Salvar alterações" : t.adicionar}
                    </Button>
                </div>
            </form>
        </>
    );
}
