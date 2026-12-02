import Link from "next/link";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { moeda, moedaInteira } from "@/lib/utils/resumoUtils";

type Props = {
    nome: string;
    mesNome: string;
    mesAnteriorNome: string;
    /** `null` enquanto o resumo não chegou. */
    saldoMes: number | null;
    diferencaSaldo: number | null;
    erro: boolean;
    onAbrirBusca?: () => void;
};

function iniciais(nome: string) {
    const partes = nome.trim().split(/\s+/);
    const letras = partes.length > 1 ? [partes[0], partes[partes.length - 1]] : partes;
    return letras.map((p) => p.charAt(0).toUpperCase()).join("");
}

function comparacao(diferenca: number | null, mesAnterior: string) {
    if (diferenca === null) return null;
    if (diferenca === 0) return `Igual a ${mesAnterior}`;
    const valor = moedaInteira(Math.abs(diferenca));
    return diferenca > 0
        ? `▲ ${valor} a mais que em ${mesAnterior}`
        : `▼ ${valor} a menos que em ${mesAnterior}`;
}

export function TopoSaldo({
    nome,
    mesNome,
    mesAnteriorNome,
    saldoMes,
    diferencaSaldo,
    erro,
    onAbrirBusca,
}: Props) {
    const negativo = saldoMes !== null && saldoMes < 0;
    const valor = saldoMes === null ? "—" : moeda(saldoMes);
    const texto = erro ? "Não foi possível carregar" : comparacao(diferencaSaldo, mesAnteriorNome);

    return (
        // As margens negativas levam a faixa até a borda da tela, por cima do respiro do layout.
        <header
            className={cn(
                "-mx-3.5 -mt-3.5 mb-3.5 rounded-b-4xl px-5 pt-3.5 pb-5.5",
                negativo ? "bg-coral" : "bg-lima",
            )}
        >
            <div className="@container mx-auto max-w-160">
                <div className="mb-4.5 flex items-center gap-2.5">
                    <Link
                        href="/configuracao"
                        aria-label="Configurações"
                        className="grid size-10.5 shrink-0 place-items-center rounded-full bg-primary text-sm font-extrabold text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        {iniciais(nome)}
                    </Link>
                    <div className="min-w-0 flex-1">
                        <h1
                            className="truncate font-titulo text-[19px] leading-[1.15] font-extrabold tracking-[-0.02em]"
                            title={`Olá, ${nome}`}
                        >
                            Olá, {nome}
                        </h1>
                        <p className="text-[12.5px] font-semibold text-[#55607a]">Seu caixa em {mesNome}</p>
                    </div>
                    {onAbrirBusca && (
                        <button
                            type="button"
                            aria-label="Buscar"
                            onClick={onAbrirBusca}
                            className="grid size-10.5 shrink-0 cursor-pointer place-items-center rounded-full bg-white/60 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <Search className="size-5.5" />
                        </button>
                    )}
                </div>

                <p
                    className={cn(
                        "text-[11px] font-extrabold tracking-[.07em] uppercase",
                        negativo ? "text-[#9a3412]" : "text-[#55607a]",
                    )}
                >
                    Saldo do mês
                </p>
                {/* O valor nunca corta: com milhões, a fonte encolhe até caber na largura do topo. */}
                <p
                    className="mt-1 mb-1.5 font-titulo leading-none font-extrabold tracking-[-0.035em] whitespace-nowrap tabular-nums"
                    style={{ fontSize: `min(40px, calc(100cqi / ${valor.length * 0.6}))` }}
                >
                    {valor}
                </p>
                {texto && (
                    <p className={cn("text-[13px] font-bold", negativo ? "text-[#9a3412]" : "text-[#3d4a2a]")}>
                        {texto}
                    </p>
                )}
            </div>
        </header>
    );
}
