import { useId } from "react";
import type { LucideIcon } from "lucide-react";
import { Info, Layers, PiggyBank, ShieldCheck, TrendingUp } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { plural } from "@/lib/utils/resumoUtils";

type SecaoInvestimentosProps = {
    ativo: boolean;
    /** Quantos investimentos a conta tem: desligado com dados, a nota avisa que nada é apagado. */
    quantidade: number;
    desabilitado?: boolean;
    onMudar(ativo: boolean): void;
};

export const NOME_INTERRUPTOR = "Acompanhar investimentos e dinheiro guardado";

// O mesmo interruptor das categorias, em azul.
export const interruptorGuardadoCls =
    "relative cursor-pointer px-0.5 after:absolute after:-inset-2 after:content-[''] data-[size=default]:h-7! data-[size=default]:w-11.5! data-[state=checked]:bg-[#6f8fe8] data-[state=unchecked]:bg-[#cfd6df] [&>span]:size-5.5! [&>span]:data-[state=checked]:translate-x-4.5";

const VANTAGENS: { Icone: LucideIcon; titulo: string; texto: string }[] = [
    { Icone: Layers, titulo: "Tudo o que você tem, num lugar só", texto: "Cofrinho, poupança e aplicações somados na Tela inicial, sem abrir o app de cada banco." },
    { Icone: TrendingUp, titulo: "Veja quanto o dinheiro cresceu", texto: "Cada valor anotado entra no histórico, e o gráfico mostra a evolução mês a mês." },
    { Icone: ShieldCheck, titulo: "Seu caixa continua igual", texto: "Esse dinheiro fica à parte: receitas, despesas, saldo e relatórios não mudam." },
];

export function SecaoInvestimentos({ ativo, quantidade, desabilitado, onMudar }: SecaoInvestimentosProps) {
    const id = useId();
    return (
        <section aria-labelledby={`${id}-titulo`}>
            <h2 id={`${id}-titulo`} className="mb-0.5 font-titulo text-[17px] font-extrabold tracking-[-0.02em]">Investimentos</h2>
            <p className="text-[12.5px] font-semibold text-muted-foreground">Anote o que você tem guardado e aplicado, separado das contas do caixa.</p>

            <div className="mt-4 flex items-center gap-3.5 rounded-[20px] bg-background px-4.5 py-4">
                <span aria-hidden className={cn("grid size-9 shrink-0 place-items-center rounded-xl", ativo ? "bg-guardado" : "bg-divisoria")}>
                    <PiggyBank className="size-4.5" />
                </span>
                <div className="min-w-0 flex-1">
                    <p id={`${id}-nome`} className="text-[14.5px] font-extrabold">{NOME_INTERRUPTOR}</p>
                    <p className="mt-0.5 text-[12.5px] font-semibold text-[#55607a]">
                        {ativo ? "Ligado: a faixa aparece no fim da Tela inicial." : "Desligado: a faixa não aparece na Tela inicial."}
                    </p>
                </div>
                <Switch checked={ativo} onCheckedChange={onMudar} disabled={desabilitado} aria-labelledby={`${id}-nome`}
                    className={interruptorGuardadoCls} />
            </div>

            {!ativo && quantidade > 0 && (
                <p className="mt-3.5 flex items-start gap-2.25 rounded-[14px] bg-pendente px-3.5 py-2.75 text-[13px] leading-[1.4] font-semibold">
                    <Info aria-hidden className="mt-px size-4 shrink-0" />
                    <span>
                        Seus <b className="font-extrabold">{plural(quantidade, "investimento", "investimentos")}</b> e os valores anotados continuam salvos.
                        Ao ligar de novo, eles voltam como estavam.
                    </span>
                </p>
            )}

            <ul className="mt-4 grid grid-cols-3 gap-3">
                {VANTAGENS.map(({ Icone, titulo, texto }) => (
                    <li key={titulo} className="flex items-start gap-2.5 text-[13px] leading-[1.4] font-semibold text-[#55607a]">
                        <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl bg-guardado text-foreground">
                            <Icone className="size-4.5" />
                        </span>
                        <span><b className="block font-extrabold text-foreground">{titulo}</b>{texto}</span>
                    </li>
                ))}
            </ul>
        </section>
    );
}
