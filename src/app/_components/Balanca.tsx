import { useId } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { ItemResumo, ResumoTelaInicial, TotaisDoMes } from "@/lib/types/resumo.types";
import { moeda, plural } from "@/lib/utils/resumoUtils";
import { Esqueleto, EsqueletoLinhas } from "@/components/Esqueleto";
import { LinhaLancamento } from "./LinhaLancamento";

type Props = {
    resumo: ResumoTelaInicial | null;
    erro: boolean;
    carregando: boolean;
    saldoMes: number;
    hoje: string;
    onNovo(tipo: TipoLancamento): void;
};

// Enquanto carrega, a balança fica com a altura que tem com as três últimas de cada lado.
export function Balanca({ resumo, erro, carregando, saldoMes, hoje, onNovo }: Props) {
    const idSaldo = useId();
    const negativo = saldoMes < 0;

    return (
        <div className={cn("relative col-span-12 grid grid-cols-2 gap-3.5", carregando && "min-h-93.5")}>
            <section
                aria-labelledby={idSaldo}
                className="absolute top-16.5 left-1/2 z-2 -translate-1/2 rounded-full border-6 border-background bg-card px-6.5 py-3 text-center shadow-[0_6px_18px_rgba(43,54,72,0.12)]"
            >
                <small
                    id={idSaldo}
                    className={cn(
                        "block text-[10.5px] font-extrabold tracking-[.08em] uppercase",
                        negativo ? "text-[#9a3412]" : "text-[#4d7c0f]",
                    )}
                >
                    Saldo do mês
                </small>
                <b className="font-titulo text-[22px] font-extrabold whitespace-nowrap tabular-nums">
                    {resumo ? moeda(saldoMes) : carregando ? <Esqueleto /> : "—"}
                </b>
            </section>

            <Lado
                tipo="receita"
                rotulo="Entradas do mês"
                totais={resumo?.entradas}
                detalhe={(t) => `${plural(t.quantidadePagos, "recebida", "recebidas")} · ${moeda(t.pendente)} pendente · total ${moeda(t.total)}`}
                extra={null}
                itens={resumo?.ultimasReceitas}
                vazio="Nenhuma receita ainda."
                botao="Nova receita"
                erro={erro}
                carregando={carregando}
                hoje={hoje}
                onNovo={onNovo}
            />
            <Lado
                tipo="despesa"
                rotulo="Saídas do mês"
                totais={resumo?.saidas}
                detalhe={(t) => `${plural(t.quantidadePagos, "paga", "pagas")} · ${moeda(t.pendente)} pendente · total ${moeda(t.total)}`}
                extra={
                    resumo?.maiorImpacto
                        ? `maior impacto: ${resumo.maiorImpacto.categoria}, ${moeda(resumo.maiorImpacto.valor)}`
                        : null
                }
                itens={resumo?.ultimasDespesas}
                vazio="Nenhuma despesa ainda."
                botao="Nova despesa"
                erro={erro}
                carregando={carregando}
                hoje={hoje}
                onNovo={onNovo}
            />
        </div>
    );
}

type LadoProps = {
    tipo: TipoLancamento;
    rotulo: string;
    totais: TotaisDoMes | undefined;
    detalhe(t: TotaisDoMes): string;
    extra: string | null;
    itens: ItemResumo[] | undefined;
    vazio: string;
    botao: string;
    erro: boolean;
    carregando: boolean;
    hoje: string;
    onNovo(tipo: TipoLancamento): void;
};

function Lado({ tipo, rotulo, totais, detalhe, extra, itens, vazio, botao, erro, carregando, hoje, onNovo }: LadoProps) {
    const id = useId();
    const direita = tipo === "despesa";

    return (
        <section
            aria-labelledby={id}
            className={cn(
                "@container flex min-w-0 flex-col rounded-bloco px-5.5 py-5",
                direita ? "bg-coral text-right" : "bg-lima",
            )}
        >
            <h2
                id={id}
                className="text-[11.5px] font-extrabold tracking-[.07em] uppercase opacity-70"
            >
                {rotulo}
            </h2>
            {/* Folga do lado do saldo do mês, que fica por cima da junção dos dois blocos. */}
            <div className={direita ? "pl-30" : "pr-30"}>
                {carregando ? <p className="mt-2 mb-0.5 text-[44px] leading-none"><Esqueleto /></p> : <ValorGrande valor={totais?.pago} />}
                <div className="text-[12.5px] font-semibold opacity-68">
                    {totais && <p>{detalhe(totais)}</p>}
                    {extra && <p>{extra}</p>}
                </div>
            </div>

            <div className="mt-2.5 text-left">
                {erro && !itens ? (
                    <p className="py-2 text-[13.5px] font-semibold opacity-70">Não foi possível carregar</p>
                ) : carregando ? (
                    <EsqueletoLinhas linhas={3} />
                ) : itens && itens.length === 0 ? (
                    <p className="py-2 text-[13.5px] font-semibold opacity-70">{vazio}</p>
                ) : (
                    <ul>
                        {itens?.map((item) => (
                            <LinhaLancamento key={item.id} item={item} hoje={hoje} />
                        ))}
                    </ul>
                )}
            </div>

            <div className={cn("mt-auto flex pt-3", direita && "justify-end")}>
                <button
                    type="button"
                    onClick={() => onNovo(tipo)}
                    className="inline-flex cursor-pointer items-center gap-1.75 rounded-full bg-primary px-4.25 py-2.75 text-[13.5px] font-extrabold text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                    <Plus className="size-4.5" />
                    {botao}
                </button>
            </div>
        </section>
    );
}

// "R$" e os centavos menores que os reais, como no mockup. O valor nunca corta: quando não cabe
// ao lado do saldo do mês (1024px com milhões), a fonte encolhe. 0.4em é a largura média de um
// caractere do valor, medida na tela; 120px é a folga `pr-30`/`pl-30`.
function ValorGrande({ valor }: { valor: number | undefined }) {
    const texto = valor === undefined ? "—" : moeda(valor);
    const [reais, cents] = texto.replace("R$\u00a0", "").split(",");
    return (
        <p
            className="mt-2 mb-0.5 font-titulo leading-none font-extrabold tracking-[-0.045em] whitespace-nowrap tabular-nums"
            style={{ fontSize: `min(44px, calc((100cqi - 120px) / ${texto.length * 0.4}))` }}
        >
            {valor === undefined ? (
                texto
            ) : (
                <>
                    <small className="text-[.45em] tracking-[-0.02em]">R$</small> {reais}
                    <small className="text-[.45em] tracking-[-0.02em]">,{cents}</small>
                </>
            )}
        </p>
    );
}
