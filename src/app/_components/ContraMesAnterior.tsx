import { useId } from "react";
import { cn } from "@/lib/utils";
import { Esqueleto } from "@/components/Esqueleto";

type Props = {
    mesAnteriorNome: string;
    variacaoEntradas: number | null;
    variacaoSaidas: number | null;
    diferencaSaldo: number | null;
    erro: boolean;
    carregando: boolean;
};

type Tom = "bom" | "ruim" | "neutro";

// Subir é bom para entradas e saldo, e ruim para saídas.
function tom(valor: number | null, subirEBom: boolean): Tom {
    if (valor === null || valor === 0) return "neutro";
    return valor > 0 === subirEBom ? "bom" : "ruim";
}

function seta(valor: number) {
    if (valor > 0) return "▲ ";
    if (valor < 0) return "▼ ";
    return "";
}

function Selo({ texto, tom }: { texto: string; tom: Tom }) {
    return (
        <span
            className={cn(
                "inline-block rounded-full px-2 py-0.75 text-[11.5px] font-extrabold whitespace-nowrap tabular-nums",
                tom === "bom" && "bg-lima text-[#3f6212]",
                tom === "ruim" && "bg-coral text-[#9a3412]",
                tom === "neutro" && "bg-background text-muted-foreground",
            )}
        >
            {texto}
        </span>
    );
}

export function ContraMesAnterior({
    mesAnteriorNome,
    variacaoEntradas,
    variacaoSaidas,
    diferencaSaldo,
    erro,
    carregando,
}: Props) {
    const id = useId();
    const pct = (v: number | null) => (v === null ? "—" : `${seta(v)}${Math.abs(v)}%`);
    const reais = (v: number | null) =>
        v === null
            ? "—"
            : `${seta(v)}R$ ${Math.abs(Math.round(v)).toLocaleString("pt-BR")}`;

    const linhas = [
        { nome: "Entradas", texto: pct(variacaoEntradas), tom: tom(variacaoEntradas, true) },
        { nome: "Saídas", texto: pct(variacaoSaidas), tom: tom(variacaoSaidas, false) },
        { nome: "Saldo", texto: reais(diferencaSaldo), tom: tom(diferencaSaldo, true) },
    ];

    return (
        <section
            aria-labelledby={id}
            className={cn("col-span-6 min-w-0 rounded-bloco bg-card px-5.5 py-5 ring-1 ring-border xl:col-span-3", carregando && "min-h-40.75")}
        >
            <h2 id={id} className="text-[11.5px] font-extrabold tracking-[.07em] uppercase opacity-70">
                Contra {mesAnteriorNome}
            </h2>
            {erro ? (
                <p className="mt-2 text-[12.5px] font-semibold opacity-68">Não foi possível carregar</p>
            ) : (
                <dl className="mt-1.5">
                    {linhas.map((l) => (
                        <div key={l.nome} className="flex items-center justify-between gap-2 py-1.25 text-[13px] font-bold">
                            <dt>{l.nome}</dt>
                            <dd>
                                {carregando ? <Esqueleto className="h-5.5 w-14 rounded-full" /> : <Selo texto={l.texto} tom={l.tom} />}
                            </dd>
                        </div>
                    ))}
                </dl>
            )}
        </section>
    );
}
