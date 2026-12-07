import { useId, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { LoadingDots } from "@/components/lancamento/lista/LoadingDots";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { ItemLista } from "@/lib/types/lancamentoLista.types";
import { moeda } from "@/lib/utils/resumoUtils";
import { diaDaSemana, tituloDoDia, totaisDoDia } from "../calendarioUtils";
import type { FiltroPendentes, usePendentesPainel } from "../usePendentesPainel";
import { LinhaConta } from "./LinhaConta";

export type Aba = "dia" | "pendentes";

type PainelLateralProps = {
    aba: Aba;
    estado: "pronto" | "carregando" | "erro";
    hoje: string;
    referencia: string;
    contasDoDia: ContaCalendario[];
    pendentes: ReturnType<typeof usePendentesPainel>;
    onAba(aba: Aba): void;
    onAbrir(conta: ContaCalendario): void;
    onBaixar(conta: ContaCalendario): void;
    onNovo(tipo: TipoLancamento): void;
};

const ABAS: [Aba, string][] = [["dia", "Dia selecionado"], ["pendentes", "Todas as pendentes"]];

const FILTROS: [FiltroPendentes, string][] = [
    ["todas", "Todas pendentes"],
    ["vencidas", "Vencidas"],
    ["proximas", "Próximas (7 dias)"],
    ["futuras", "Futuras (+ de 7 dias)"],
];

const POR_PAGINA = 5;

const pilula = "cursor-pointer rounded-full font-extrabold text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-foreground aria-pressed:text-white aria-selected:bg-foreground aria-selected:text-white";

const despesaDaLista = ({ id, descricao, categoria, valor, data, observacoes }: ItemLista): ContaCalendario =>
    ({ id, descricao, categoria, valor, data, observacoes, tipo: "despesa" });

export function PainelLateral({ aba, onAba, ...props }: PainelLateralProps) {
    const id = useId();
    return (
        <section aria-label="Painel lateral" className="rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border">
            <div role="tablist" className="mb-3.5 flex gap-1 rounded-full bg-background p-1">
                {ABAS.map(([valor, rotulo]) => (
                    <button key={valor} type="button" role="tab" id={`${id}-${valor}`} aria-selected={aba === valor}
                        aria-controls={`${id}-painel`} onClick={() => onAba(valor)}
                        className={cn(pilula, "flex-1 py-1.75 text-[12.5px]")}>
                        {rotulo}
                    </button>
                ))}
            </div>
            <div role="tabpanel" id={`${id}-painel`} aria-labelledby={`${id}-${aba}`}>
                {aba === "dia" ? <DiaSelecionado {...props} /> : <TodasPendentes {...props} />}
            </div>
        </section>
    );
}

function DiaSelecionado({ estado, hoje, referencia, contasDoDia, onAbrir, onBaixar, onNovo }: Omit<PainelLateralProps, "aba" | "onAba">) {
    const totais = totaisDoDia(contasDoDia, hoje);
    // Enquanto o mês carrega ou se ele falhou, o dia ainda não tem contas conhecidas: nem zero nem "nada pendente".
    const semDados = estado === "carregando" ? <LoadingDots /> : estado === "erro" ? "—" : null;
    return (
        <>
            <h3 className="font-titulo text-xl font-extrabold tracking-[-0.02em]">{tituloDoDia(referencia, hoje)}</h3>
            <p className="text-[12.5px] font-semibold capitalize opacity-70">{diaDaSemana(referencia)}</p>
            <TotaisDoDia aPagar={semDados ?? moeda(totais.aPagar)} aReceber={semDados ?? moeda(totais.aReceber)} />
            {contasDoDia.length > 3 && (
                <p className="mt-2 mb-0.5 text-xs font-bold text-muted-foreground">
                    {contasDoDia.length} contas neste dia · role para ver todas
                </p>
            )}
            <div className="-mr-2 max-h-75 overflow-auto pr-2">
                {contasDoDia.length > 0 ? (
                    <ul>
                        {contasDoDia.map((conta) => (
                            <LinhaConta key={`${conta.tipo}-${conta.id}`} conta={conta} hoje={hoje}
                                onAbrir={() => onAbrir(conta)} onBaixar={() => onBaixar(conta)} />
                        ))}
                    </ul>
                ) : (
                    <p className="px-1.5 py-3.5 text-sm font-semibold text-muted-foreground">
                        {estado === "erro" ? "Não foi possível carregar" : semDados ?? "Nada pendente neste dia."}
                    </p>
                )}
            </div>
            <BotoesNovo onNovo={onNovo} />
        </>
    );
}

function TotaisDoDia({ aPagar, aReceber }: { aPagar: ReactNode; aReceber: ReactNode }) {
    return (
        <div className="mt-2.5 mb-1.5 flex gap-2">
            {([["A pagar", aPagar, "bg-coral"], ["A receber", aReceber, "bg-lima"]] as const).map(([rotulo, valor, cor]) => (
                <div key={rotulo} className={cn("flex-1 rounded-[14px] px-3 py-2.25 text-[11.5px] font-bold", cor)}>
                    <span>{rotulo}</span>
                    <b className="block font-titulo text-base font-extrabold whitespace-nowrap tabular-nums">{valor}</b>
                </div>
            ))}
        </div>
    );
}

function BotoesNovo({ onNovo }: { onNovo(tipo: TipoLancamento): void }) {
    return (
        <div className="mt-3 flex gap-2">
            {([["despesa", "Adicionar despesa"], ["receita", "Adicionar receita"]] as const).map(([tipo, rotulo]) => (
                <button key={tipo} type="button" onClick={() => onNovo(tipo)}
                    className="flex flex-1 cursor-pointer items-center justify-center gap-1.75 rounded-full bg-background py-2.25 text-[12.5px] font-extrabold outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {/* O "+" do lucide é desenhado com 5/24 de folga dentro do ícone; a margem negativa iguala o respiro visual dos dois lados. */}
                    <Plus aria-hidden className="-ml-1 size-4.5" />
                    {rotulo}
                </button>
            ))}
        </div>
    );
}

function TodasPendentes({ hoje, pendentes, onAbrir, onBaixar }: Omit<PainelLateralProps, "aba" | "onAba">) {
    const { filtro, setFiltro, pagina, itens, total, anterior, proxima, estado } = pendentes;
    const inicio = (pagina - 1) * POR_PAGINA + 1;
    const fim = Math.min(pagina * POR_PAGINA, total);

    return (
        <>
            <div className="mb-1 flex flex-wrap gap-1.25">
                {FILTROS.map(([valor, rotulo]) => (
                    <button key={valor} type="button" aria-pressed={filtro === valor} onClick={() => setFiltro(valor)}
                        className={cn(pilula, "bg-background px-2.5 py-1.25 text-[11.5px]")}>
                        {rotulo}
                    </button>
                ))}
            </div>
            {estado === "pronto" && itens.length > 0 ? (
                <>
                    <ul>
                        {itens.map(despesaDaLista).map((conta) => (
                            <LinhaConta key={conta.id} conta={conta} hoje={hoje}
                                onAbrir={() => onAbrir(conta)} onBaixar={() => onBaixar(conta)} />
                        ))}
                    </ul>
                    <div className="mt-2 flex items-center gap-2 text-[12.5px] font-semibold text-muted-foreground">
                        Mostrando {inicio} a {fim} de {total} itens
                        <span className="ml-auto flex gap-1.5">
                            {pagina > 1 && <BotaoPagina onClick={anterior}>Anterior</BotaoPagina>}
                            {fim < total && <BotaoPagina onClick={proxima}>Próxima</BotaoPagina>}
                        </span>
                    </div>
                </>
            ) : (
                <p className="px-1.5 py-6.5 text-sm font-semibold text-muted-foreground">
                    {estado === "carregando" ? <LoadingDots />
                        : estado === "erro" ? "Não foi possível carregar"
                            : "Nenhuma despesa pendente com esse filtro."}
                </p>
            )}
        </>
    );
}

function BotaoPagina({ onClick, children }: { onClick(): void; children: string }) {
    return (
        <button type="button" onClick={onClick}
            className="cursor-pointer rounded-full bg-background px-3 py-1.5 text-xs font-extrabold text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {children}
        </button>
    );
}
