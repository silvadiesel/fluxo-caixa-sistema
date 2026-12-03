"use client";

import { useId, useState, type ReactNode } from "react";
import { CalendarIcon, ChevronDownIcon, MinusIcon, PlusIcon, Trash2, XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Dialog, DialogDescription, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import dayjs from "@/lib/config/dayjs.config";
import type { Lancamento, StatusLancamento, TipoLancamento } from "@/lib/types/lancamento.types";
import { cn } from "@/lib/utils";
import { avisoErro, avisoOk } from "@/lib/utils/avisos";
import { textosDoTipo } from "@/lib/utils/lancamento";
import { DeleteEntrySheet } from "./DeleteEntrySheet";
import { FolhaCategoria } from "./FolhaCategoria";
import { FolhaData } from "./FolhaData";
import { useLancamentoForm } from "@/lib/hooks/useLancamentoForm";

type LancamentoTelaCheiaProps = {
    tipo: TipoLancamento;
    lancamento?: Lancamento;
    dataInicial?: string;
    open: boolean;
    onOpenChange(v: boolean): void;
    onSalvo(): void;
};

const MAX_PARCELAS = 60;

export function LancamentoTelaCheia({
    tipo,
    lancamento,
    dataInicial,
    open,
    onOpenChange,
    onSalvo,
}: LancamentoTelaCheiaProps) {
    const concluir = () => {
        onOpenChange(false);
        onSalvo();
    };
    const f = useLancamentoForm({
        tipo,
        lancamento,
        dataInicial,
        onSalvo: concluir,
    });

    // Mesma trava do modal: fechar no meio do envio deixaria o envio órfão.
    const mudarAberto = (v: boolean) => {
        if (!v && f.enviando) return;
        onOpenChange(v);
    };

    return (
        <Dialog open={open} onOpenChange={mudarAberto}>
            <DialogPortal>
                <DialogPrimitive.Content className="fixed inset-0 z-50 flex flex-col bg-pontilhado text-foreground outline-none data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom">
                    <EntryForm tipo={tipo} f={f} lancamento={lancamento}
                        fechar={() => mudarAberto(false)} onExcluido={concluir} />
                </DialogPrimitive.Content>
            </DialogPortal>
        </Dialog>
    );
}

async function excluirLancamento({ tipo, id }: Lancamento): Promise<boolean> {
    try {
        const resposta = await fetch(`${textosDoTipo(tipo).endpoint}/${id}`, { method: "DELETE" });
        if (!resposta.ok) throw new Error(`Delete request failed (${resposta.status})`);
    } catch {
        avisoErro(`Não deu para excluir a ${tipo}`, { descricao: "Ela continua na lista." });
        return false;
    }

    avisoOk(tipo === "receita" ? "Receita excluída" : "Despesa excluída");
    return true;
}

const rotuloCls = "mb-1.5 block text-[11px] font-extrabold tracking-[0.07em] text-[#55607a] uppercase";
const campoCls =
    "w-full min-w-0 rounded-[14px] bg-card px-3.5 py-3.25 text-base/[22.5px] font-semibold text-foreground shadow-[0_0_0_1px_#dbe2ea] outline-none placeholder:font-medium placeholder:text-muted-foreground focus-visible:shadow-[0_0_0_2px_#9fd43c]";
const linhaCls =
    "mb-2.5 flex w-full cursor-pointer items-center gap-2.5 rounded-[14px] bg-card px-3.5 py-2.5 text-left text-muted-foreground shadow-[0_0_0_1px_#dbe2ea] outline-none focus-visible:ring-2 focus-visible:ring-ring";
const chipCls =
    "relative inline-flex cursor-pointer items-center rounded-full bg-card px-3.5 py-2.25 text-[13.5px] font-extrabold shadow-[0_0_0_1px_#dbe2ea] outline-none before:absolute before:inset-x-0 before:-inset-y-1 before:content-[''] focus-visible:ring-2 focus-visible:ring-ring";
const erroCls = "shadow-[0_0_0_2px_#e2543a]";

function Erro({ children }: { children?: string }) {
    if (!children) return null;
    return <p className="mt-1 text-[12px] font-semibold text-[#c2412d]">{children}</p>;
}

function Linha({
    rotulo,
    children,
    icone,
    invalido,
    onClick,
}: {
    rotulo: string;
    children: ReactNode;
    icone: ReactNode;
    invalido?: boolean;
    onClick(): void;
}) {
    return (
        <button type="button" onClick={onClick} className={cn(linhaCls, invalido && erroCls)}>
            <span className="min-w-0 flex-1">
                <span className="block text-[10.5px] font-extrabold tracking-[0.07em] text-[#55607a] uppercase">
                    {rotulo}
                </span>
                {children}
            </span>
            {icone}
        </button>
    );
}

const hoje = () => dayjs().format("YYYY-MM-DD");
const dataCurta = (ymd: string) => dayjs(ymd).format("DD/MM/YYYY");

type EntryFormProps = {
    tipo: TipoLancamento;
    f: ReturnType<typeof useLancamentoForm>;
    lancamento?: Lancamento;
    fechar(): void;
    onExcluido(): void;
};

function EntryForm({ tipo, f, lancamento, fechar, onExcluido }: EntryFormProps) {
    const t = textosDoTipo(tipo);
    const id = useId();
    // null = nenhuma folha; "data" = data do lançamento; número = índice da parcela.
    const [folhaData, setFolhaData] = useState<"data" | number | null>(null);
    const [folhaCategoria, setFolhaCategoria] = useState(false);
    const [folhaExclusao, setFolhaExclusao] = useState(false);
    const [avisoParcelar, setAvisoParcelar] = useState(false);

    const opcoesStatus: [StatusLancamento, string][] = [
        ["pago", t.pago],
        ["pendente", "Pendente"],
        ["cancelado", "Cancelado"],
    ];
    const numero = Number(f.parcelas.numero) || 1;
    const dataDaFolha = folhaData === "data" ? f.data : folhaData !== null ? f.parcelas.lista[folhaData]?.data : "";

    const parcelar = () => {
        if (!f.podeParcelar) {
            setAvisoParcelar(true);
            return;
        }
        setAvisoParcelar(false);
        f.parcelas.alternar();
    };

    return (
        <form
            noValidate
            onSubmit={(e) => {
                e.preventDefault();
                void f.salvar();
            }}
            className="flex min-h-0 flex-1 flex-col"
        >
            <div
                className={cn(
                    "shrink-0 rounded-b-4xl px-4.5 pt-[calc(14px+env(safe-area-inset-top))] pb-5",
                    tipo === "receita" ? "bg-lima" : "bg-coral",
                )}
            >
                <div className="mb-3.5 flex items-center">
                    <button
                        type="button"
                        aria-label="Fechar"
                        disabled={f.enviando}
                        onClick={fechar}
                        className="grid size-10.5 shrink-0 cursor-pointer place-items-center rounded-full bg-white/60 outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <XIcon className="size-5" />
                    </button>
                    <DialogTitle className="flex-1 text-center font-titulo text-lg font-extrabold">
                        {f.editando ? t.editar : t.novo}
                    </DialogTitle>
                    {lancamento ? (
                        <button type="button" aria-label="Excluir" aria-haspopup="dialog" disabled={f.enviando}
                            onClick={() => setFolhaExclusao(true)}
                            className="grid size-10.5 shrink-0 cursor-pointer place-items-center rounded-full bg-card/60 text-destructive outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">
                            <Trash2 aria-hidden className="size-5" />
                        </button>
                    ) : <span className="w-10.5 shrink-0" />}
                </div>
                <DialogDescription className="sr-only">
                    {f.editando
                        ? `Edite as informações da ${tipo}.`
                        : `Preencha as informações para adicionar uma nova ${tipo}.`}
                </DialogDescription>
                <label htmlFor={`${id}-valor`} className={rotuloCls}>
                    Valor *
                </label>
                <div className="flex items-baseline gap-2 font-titulo text-[22px] font-extrabold">
                    <span>R$</span>
                    <input
                        id={`${id}-valor`}
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder="0,00"
                        value={f.valor}
                        onChange={(e) => f.setValor(e.target.value)}
                        aria-invalid={!!f.erros.valor || undefined}
                        className="w-full min-w-0 flex-1 bg-transparent text-[42px] leading-none tracking-[-0.03em] tabular-nums outline-none placeholder:text-foreground/35"
                    />
                </div>
                <Erro>{f.erros.valor}</Erro>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-5">
                <div className="mb-3">
                    <label htmlFor={`${id}-descricao`} className={rotuloCls}>
                        Descrição *
                    </label>
                    <input
                        id={`${id}-descricao`}
                        autoComplete="off"
                        placeholder={t.exemploDescricao}
                        value={f.descricao}
                        onChange={(e) => f.setDescricao(e.target.value)}
                        aria-invalid={!!f.erros.descricao || undefined}
                        className={cn(campoCls, f.erros.descricao && erroCls)}
                    />
                    <Erro>{f.erros.descricao}</Erro>
                </div>

                <Linha
                    rotulo="Categoria *"
                    invalido={!!f.erros.categoria}
                    onClick={() => setFolhaCategoria(true)}
                    icone={<ChevronDownIcon className="size-5 shrink-0" />}
                >
                    <span
                        className={cn(
                            "block truncate text-[15px]",
                            f.categoria ? "font-bold text-foreground" : "font-semibold text-[#8a94a6]",
                        )}
                        title={f.categoria || undefined}
                    >
                        {f.categoria || "Escolher categoria"}
                    </span>
                </Linha>
                <Erro>{f.erros.categoria}</Erro>

                <Linha
                    rotulo="Data *"
                    invalido={!!f.erros.data}
                    onClick={() => setFolhaData("data")}
                    icone={<CalendarIcon className="size-5 shrink-0" />}
                >
                    <span className="block text-[15px] font-bold text-foreground tabular-nums">
                        {f.data === hoje() ? `Hoje, ${dataCurta(f.data)}` : dataCurta(f.data)}
                    </span>
                </Linha>
                <Erro>{f.erros.data}</Erro>

                <span id={`${id}-status`} className={cn(rotuloCls, "mt-3.5")}>
                    Status
                </span>
                <div role="group" aria-labelledby={`${id}-status`} className="mb-3 flex rounded-full bg-divisoria p-1">
                    {opcoesStatus.map(([valor, rotulo]) => (
                        <button
                            key={valor}
                            type="button"
                            aria-pressed={f.status === valor}
                            onClick={() => f.setStatus(valor)}
                            className="relative flex-1 cursor-pointer rounded-full py-2.25 text-[13.5px] font-extrabold text-[#55607a] outline-none before:absolute before:inset-x-0 before:-inset-y-1 before:content-[''] focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-primary aria-pressed:text-primary-foreground"
                        >
                            {rotulo}
                        </button>
                    ))}
                </div>

                {f.observacaoAberta && (
                    <div className="mb-3">
                        <label htmlFor={`${id}-obs`} className={rotuloCls}>
                            Observações
                        </label>
                        <textarea
                            id={`${id}-obs`}
                            rows={3}
                            placeholder={t.exemploObservacao}
                            value={f.observacoes}
                            onChange={(e) => f.setObservacoes(e.target.value)}
                            className={cn(campoCls, "resize-none")}
                        />
                    </div>
                )}

                {f.parcelas.ativo && (
                    <div className="mb-3 rounded-3xl bg-card p-3.5 shadow-[0_0_0_1px_#dbe2ea]">
                        <div className="mb-3 flex items-center">
                            <b className="flex-1 font-titulo text-base font-extrabold">Parcelas</b>
                            <button
                                type="button"
                                onClick={f.parcelas.alternar}
                                className="relative cursor-pointer rounded-full bg-background px-3 py-1.75 text-[13.5px] font-extrabold outline-none before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-[''] focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                Remover
                            </button>
                        </div>
                        <div className="mb-2.5 flex items-center gap-3 text-sm font-bold">
                            <span className="flex-1">Número de parcelas</span>
                            <button
                                type="button"
                                aria-label="Menos uma parcela"
                                disabled={numero <= 1}
                                onClick={() => f.parcelas.definirNumero(String(numero - 1))}
                                className="relative grid size-9.5 cursor-pointer place-items-center rounded-full bg-background outline-none before:absolute before:-inset-0.75 before:content-[''] focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <MinusIcon className="size-5" />
                            </button>
                            <output
                                aria-label="Número de parcelas"
                                className="min-w-6.5 text-center font-titulo text-xl font-extrabold tabular-nums"
                            >
                                {numero}
                            </output>
                            <button
                                type="button"
                                aria-label="Mais uma parcela"
                                disabled={numero >= MAX_PARCELAS}
                                onClick={() => f.parcelas.definirNumero(String(numero + 1))}
                                className="relative grid size-9.5 cursor-pointer place-items-center rounded-full bg-background outline-none before:absolute before:-inset-0.75 before:content-[''] focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <PlusIcon className="size-5" />
                            </button>
                        </div>
                        <ul>
                            {f.parcelas.lista.map((parcela, i) => (
                                <li key={parcela.numero} className="flex items-center gap-2 py-1.5">
                                    <em className="w-8.5 shrink-0 text-[12.5px] font-extrabold text-muted-foreground not-italic tabular-nums">
                                        {parcela.numero}/{f.parcelas.lista.length}
                                    </em>
                                    <button
                                        type="button"
                                        aria-label={`Data da parcela ${parcela.numero}`}
                                        onClick={() => setFolhaData(i)}
                                        className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[12px] bg-background px-2.75 py-2.5 text-sm font-bold tabular-nums outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        {dataCurta(parcela.data)}
                                        <CalendarIcon className="size-4 text-muted-foreground" />
                                    </button>
                                    <label className="flex min-w-0 flex-1 items-center gap-1.5 rounded-[12px] bg-background px-2.75 text-[13px] font-bold text-muted-foreground focus-within:ring-2 focus-within:ring-ring">
                                        R$
                                        <input
                                            aria-label={`Valor da parcela ${parcela.numero}`}
                                            inputMode="decimal"
                                            autoComplete="off"
                                            value={parcela.valor}
                                            onChange={(e) => f.parcelas.atualizar(i, "valor", e.target.value)}
                                            className="min-w-0 flex-1 bg-transparent py-2.5 text-right font-titulo text-base/[21.75px] font-extrabold text-foreground tabular-nums outline-none"
                                        />
                                    </label>
                                </li>
                            ))}
                        </ul>
                        <Erro>{f.erros.parcelas}</Erro>
                        <p className="mt-2.5 text-[12px] font-semibold text-muted-foreground">
                            Cada parcela vira {tipo === "receita" ? "uma receita" : "uma despesa"} com &quot;(n/
                            {f.parcelas.lista.length})&quot; no fim da descrição.
                        </p>
                    </div>
                )}

                <div className="mt-1 flex flex-wrap gap-2">
                    {!f.observacaoAberta && (
                        <button type="button" onClick={f.abrirObservacao} className={chipCls}>
                            + Observação
                        </button>
                    )}
                    {!f.editando && !f.parcelas.ativo && (
                        <button type="button" onClick={parcelar} className={chipCls}>
                            + Parcelar
                        </button>
                    )}
                </div>
                {avisoParcelar && !f.podeParcelar && (
                    <p role="alert" className="mt-2 text-[12.5px] font-semibold text-[#c2412d]">
                        Preencha valor, descrição e categoria antes de parcelar
                    </p>
                )}
            </div>

            <div className="flex shrink-0 gap-2.5 bg-card px-4 pt-3 pb-[calc(22px+env(safe-area-inset-bottom))] shadow-[0_-1px_0_#dbe2ea]">
                <button
                    type="button"
                    disabled={f.enviando}
                    onClick={fechar}
                    className="flex-1 cursor-pointer rounded-full bg-background py-3.75 text-[15px] font-extrabold outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Cancelar
                </button>
                <button
                    type="submit"
                    disabled={f.enviando}
                    className="flex-[1.6] cursor-pointer rounded-full bg-primary py-3.75 text-[15px] font-extrabold text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {f.editando ? "Salvar" : t.adicionar}
                </button>
            </div>

            <FolhaCategoria
                tipo={tipo}
                value={f.categoria}
                onChange={f.setCategoria}
                open={folhaCategoria}
                onOpenChange={setFolhaCategoria}
            />
            <FolhaData
                titulo={typeof folhaData === "number" ? `Data da parcela ${folhaData + 1}` : "Data"}
                value={dataDaFolha ?? ""}
                onChange={(v) =>
                    folhaData === "data" ? f.setData(v) : folhaData !== null && f.parcelas.atualizar(folhaData, "data", v)
                }
                open={folhaData !== null}
                onOpenChange={(v) => !v && setFolhaData(null)}
            />
            {folhaExclusao && lancamento && (
                <DeleteEntrySheet lancamento={lancamento} onOpenChange={setFolhaExclusao}
                    onExcluir={async () => {
                        const excluido = await excluirLancamento(lancamento);
                        if (excluido) onExcluido();
                        return excluido;
                    }} />
            )}
        </form>
    );
}
