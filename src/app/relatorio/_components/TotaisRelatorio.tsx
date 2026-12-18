import type { DREDetalhado, Indicadores } from "@/lib/types/relatorio.types";
import { cn } from "@/lib/utils";
import { moeda } from "@/lib/utils/resumoUtils";
import { formatarPercentual } from "../relatorioUtils";
import type { useRelatorio } from "../useRelatorio";

type TotaisRelatorioProps = {
    dre: DREDetalhado;
    indicadores: Indicadores;
    comparacao: ReturnType<typeof useRelatorio>["comparacao"];
};

export function TotaisRelatorio({ dre, indicadores, comparacao }: TotaisRelatorioProps) {
    // Sem receita líquida a API devolve margem 0, que ali não quer dizer nada: a tela mostra "—".
    const margem = (valor: number) => `Margem: ${formatarPercentual(dre.receitaLiquida > 0 ? valor : null)}`;
    const blocos = [
        { titulo: "Lucro bruto", valor: dre.lucroBruto, rodape: margem(indicadores.margemBruta) },
        { titulo: "Resultado operacional", valor: dre.resultadoOperacional, rodape: margem(indicadores.margemOperacional) },
        { titulo: "Lucro", valor: dre.lucro, rodape: margem(indicadores.margemLiquida), lima: true },
    ];

    return (
        <section aria-label="Totais do período" className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
            <Bloco titulo="Receita líquida" valor={dre.receitaLiquida}>
                <Comparacao comparacao={comparacao} />
            </Bloco>
            {blocos.map(({ titulo, valor, rodape, lima }) => (
                <Bloco key={titulo} titulo={titulo} valor={valor} lima={lima}>{rodape}</Bloco>
            ))}
        </section>
    );
}

function Bloco({ titulo, valor, lima, children }: { titulo: string; valor: number; lima?: boolean; children: React.ReactNode }) {
    return (
        <div className={cn("min-w-0 rounded-3xl px-5 py-4", lima ? "bg-lima" : "bg-card ring-1 ring-border")}>
            <h2 className="text-[11.5px] font-extrabold tracking-[0.07em] uppercase opacity-70">{titulo}</h2>
            <p className="mt-1.5 mb-1 font-titulo text-[25px] font-extrabold tracking-[-0.03em] whitespace-nowrap tabular-nums">
                {moeda(valor)}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-[12.5px] font-bold text-[#55607a]">{children}</div>
        </div>
    );
}

function Comparacao({ comparacao }: Pick<TotaisRelatorioProps, "comparacao">) {
    if (!comparacao?.variacao) return <span>Sem base para comparar</span>;
    const { direcao, percentual } = comparacao.variacao;
    return (
        <>
            <span className={cn("rounded-full px-2 py-0.75 text-[11.5px] font-extrabold whitespace-nowrap",
                direcao === "sobe" ? "bg-lima text-[#3f6212]" : direcao === "cai" ? "bg-coral text-[#9a3412]" : "bg-background")}>
                {direcao === "sobe" ? "▲ " : direcao === "cai" ? "▼ " : ""}{percentual}%
            </span>
            <span title={comparacao.rotulo === "contra o período anterior" ? comparacao.titleDatas : undefined}>
                {comparacao.rotulo}
            </span>
        </>
    );
}
