import { ChevronRight, PanelRightOpen, PiggyBank } from "lucide-react";
import type { Investimento } from "@/lib/types/investimento.types";
import { cn } from "@/lib/utils";
import { valorAtual } from "@/lib/utils/investimentos";
import { formatarValor } from "@/lib/utils/lancamento";
import { moeda } from "@/lib/utils/resumoUtils";
import { tipoInvestimento } from "./tiposInvestimento";

export type Destaque = { valor: number; desde: string } | null;

/** "▲ 340,00" ou "▼ 300,00": cresceu ou diminuiu, sem dizer se foi depósito ou rendimento. */
export function seta(valor: number, comMoeda = false): string {
    const texto = comMoeda ? moeda(Math.abs(valor)) : formatarValor(Math.abs(valor));
    return `${valor < 0 ? "▼" : "▲"} ${texto}`;
}

export const chipCls = "inline-flex items-center rounded-full px-2.25 py-0.75 text-[11.5px] font-extrabold whitespace-nowrap";
export const chipCor = (valor: number) => (valor < 0 ? "bg-[#ffe4da] text-[#9a3412]" : "bg-[#ecfbcf] text-[#3f6212]");

function ChipDestaque({ destaque }: { destaque: Destaque }) {
    if (!destaque) return null;
    return <span className={cn(chipCls, chipCor(destaque.valor))}>{seta(destaque.valor, true)} desde {destaque.desde}</span>;
}

type FaixaProps = { total: number; destaque: Destaque; investimentos: Investimento[]; onAbrir(): void };

/** No fim da Tela inicial do computador. A faixa inteira abre o painel; o botão "Abrir" é o caminho pelo teclado. */
export function FaixaGuardado({ total, destaque, investimentos, onAbrir }: FaixaProps) {
    return (
        <section aria-labelledby="guardado-titulo" onClick={onAbrir}
            className="col-span-12 flex min-w-0 cursor-pointer flex-wrap items-center gap-x-5 gap-y-3 rounded-bloco bg-guardado px-5.5 py-4 transition-shadow hover:inset-ring-2 hover:inset-ring-guardado-forte">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/65">
                <PiggyBank className="size-4.5" />
            </span>
            <div className="shrink-0">
                <h2 id="guardado-titulo" className="text-[11.5px] font-extrabold tracking-[.07em] text-[#55607a] uppercase">Guardado</h2>
                <p className="mt-1 font-titulo text-[28px] leading-tight font-extrabold tracking-[-0.03em] whitespace-nowrap tabular-nums">{moeda(total)}</p>
            </div>
            <ChipDestaque destaque={destaque} />
            {investimentos.length === 0 ? (
                <p className="text-[13px] font-semibold text-[#55607a] xl:ml-3">Anote o primeiro investimento</p>
            ) : (
                <ul className="flex min-w-0 flex-1 flex-wrap gap-2 max-xl:order-last max-xl:basis-full xl:ml-3">
                    {/* Abaixo de 1280px não cabem na linha do total: descem para uma linha própria. */}
                    {investimentos.map((inv) => {
                        const { Icone } = tipoInvestimento(inv.tipo);
                        return (
                            <li key={inv.id} className="flex max-w-60 min-w-0 items-center gap-2 rounded-full bg-white/60 py-1.5 pr-3 pl-2 text-[12.5px] font-bold">
                                <Icone aria-hidden className="size-3.75 shrink-0" />
                                <span title={inv.nome} className="truncate">{inv.nome}</span>
                                <b className="font-titulo text-[13.5px] font-extrabold whitespace-nowrap tabular-nums">{formatarValor(valorAtual(inv)?.valor ?? 0)}</b>
                            </li>
                        );
                    })}
                </ul>
            )}
            <button type="button" onClick={(e) => { e.stopPropagation(); onAbrir(); }}
                className="ml-auto inline-flex shrink-0 cursor-pointer items-center gap-1.75 rounded-full bg-white/70 px-3 py-1.75 text-[12.5px] font-extrabold outline-none focus-visible:ring-2 focus-visible:ring-ring">
                Abrir<PanelRightOpen aria-hidden className="size-4" />
            </button>
        </section>
    );
}

type CartaoProps = { total: number; destaque: Destaque; onAbrir(): void };

/** No fim da Tela inicial do celular, depois das Últimas atividades. */
export function CartaoGuardado({ total, destaque, onAbrir }: CartaoProps) {
    return (
        <button type="button" onClick={onAbrir}
            className="flex w-full cursor-pointer items-center gap-3 rounded-[22px] bg-guardado px-4 py-3.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/65">
                <PiggyBank className="size-4.5" />
            </span>
            <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-extrabold tracking-[.07em] text-[#55607a] uppercase">Guardado</span>
                <span className="mt-0.5 mb-1 block font-titulo text-[22px] font-extrabold tracking-[-0.03em] whitespace-nowrap tabular-nums">{moeda(total)}</span>
                <ChipDestaque destaque={destaque} />
            </span>
            <ChevronRight aria-hidden className="size-5 shrink-0 text-[#55607a]" />
        </button>
    );
}
