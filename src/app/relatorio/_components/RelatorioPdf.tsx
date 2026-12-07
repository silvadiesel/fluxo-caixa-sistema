import { Document, Font, Image, Page, Path, StyleSheet, Svg, Text, View, pdf, type Styles } from "@react-pdf/renderer";
import dayjs from "@/lib/config/dayjs.config";
import type { RelatorioPayload } from "@/lib/types/relatorio.types";
import { moeda } from "@/lib/utils/resumoUtils";
import { comparacaoReceita, formatarPercentual, montarDre, rotuloComparacao, rotuloPeriodo, type LinhaDre } from "../relatorioUtils";

type Style = Styles[string];
type LinhaPdf = { tipo: "linha" | "forte" | "grupo" | "sub" | "total" | "final"; rotulo: string; valor: string; percentual: string };
type TotalPdf = { titulo: string; valor: string; rodape: string; seta?: "sobe" | "cai"; lima?: boolean };
export type ConteudoPdf = ReturnType<typeof conteudoDoPdf>;

export const textoDaPagina = (pagina: number, total: number) => `Página ${pagina} de ${total}`;

/** Os textos do PDF, prontos: o documento só desenha. Ficam fora indicadores, gráficos e "De cada R$ 100". */
export function conteudoDoPdf(dados: RelatorioPayload, geradoEm: Date) {
    const { dre, indicadores, periodo, comparacao } = dados;
    const temBase = dre.receitaLiquida > 0;
    const margem = (valor: number) => `Margem ${formatarPercentual(temBase ? valor : null)}`;
    const variacao = comparacaoReceita(dre.receitaLiquida, comparacao.receitaLiquidaAnterior);
    const linha = (tipo: LinhaPdf["tipo"], { rotulo, valor, percentual }: LinhaDre, negativo = false): LinhaPdf =>
        ({ tipo, rotulo, valor: `${negativo ? "− " : ""}${moeda(valor)}`, percentual: formatarPercentual(percentual) });

    const totais: TotalPdf[] = [
        {
            titulo: "Receita líquida",
            valor: moeda(dre.receitaLiquida),
            rodape: variacao ? `${variacao.percentual}% ${rotuloComparacao(periodo.tipo, comparacao.dataInicial)}` : "Sem base para comparar",
            ...(variacao && variacao.direcao !== "igual" && { seta: variacao.direcao }),
        },
        { titulo: "Lucro bruto", valor: moeda(dre.lucroBruto), rodape: margem(indicadores.margemBruta) },
        { titulo: "Resultado operacional", valor: moeda(dre.resultadoOperacional), rodape: margem(indicadores.margemOperacional) },
        { titulo: "Lucro", valor: moeda(dre.lucro), rodape: margem(indicadores.margemLiquida), lima: true },
    ];

    // No PDF todos os grupos ficam abertos.
    const linhas = montarDre(dre).flatMap((item): LinhaPdf[] => {
        if (item.tipo === "linha") return [linha(item.destaque === "receitaBruta" ? "forte" : "linha", item.linha)];
        if (item.tipo === "total") return [linha(item.final ? "final" : "total", item.linha)];
        const { titulo, total, percentual, linhas: sub } = item.grupo;
        return [linha("grupo", { rotulo: titulo, valor: total, percentual }, true), ...sub.map((l) => linha("sub", l))];
    });

    return {
        geradoEm: `Gerado em ${dayjs(geradoEm).format("DD/MM/YYYY [às] HH:mm")}`,
        titulo: "Relatório financeiro",
        subtitulo: "Demonstrativo de Resultado do Exercício (DRE)",
        pilula: rotuloPeriodo(periodo.tipo, periodo.dataInicial, periodo.dataFinal).pilulaPdf,
        totais,
        linhas,
        rodape: "Relatório gerado automaticamente pelo Sistema de Fluxo de Caixa",
    };
}

const FONTES = [
    { family: "Figtree", fonts: [500, 600, 700, 800].map((peso) => ({ arquivo: `figtree-${peso}.ttf`, fontWeight: peso })) },
    { family: "Bricolage Grotesque", fonts: [{ arquivo: "bricolage-grotesque-800.ttf", fontWeight: 800 }] },
];

/** `origem` diz de onde vem cada arquivo de `public/fonts/` (URL no navegador, data URI no teste). */
export function registrarFontes(origem: (arquivo: string) => string) {
    for (const { family, fonts } of FONTES) {
        Font.register({ family, fonts: fonts.map(({ arquivo, fontWeight }) => ({ src: origem(arquivo), fontWeight })) });
    }
    // Sem isso o react-pdf hifeniza palavras longas na quebra de linha.
    Font.registerHyphenationCallback((palavra) => [palavra]);
}

const COR = { tinta: "#2b3648", suave: "#55607a", apagado: "#6b7688", rodape: "#8a94a6", gelo: "#f4f7fa", linha: "#dfe4ea", lima: "#d9f99d" };
const titulo = { fontFamily: "Bricolage Grotesque", fontWeight: 800 } as const;

const s = StyleSheet.create({
    pagina: { paddingTop: 32, paddingHorizontal: 41, paddingBottom: 52, fontFamily: "Figtree", fontWeight: 600, color: COR.tinta, backgroundColor: "#ffffff" },
    topo: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", fontSize: 9.3, color: COR.apagado },
    logo: { flexDirection: "row", alignItems: "center", gap: 5.5 },
    marca: { ...titulo, fontSize: 14, color: COR.tinta, letterSpacing: -0.4 },
    titulo: { ...titulo, fontSize: 23, letterSpacing: -0.45, marginTop: 16 },
    subtitulo: { fontSize: 10.7, color: COR.apagado, marginTop: 1 },
    pilula: { alignSelf: "flex-start", marginTop: 9.3, backgroundColor: "#eaeef3", borderRadius: 99, paddingVertical: 4.6, paddingHorizontal: 11, fontSize: 9.8, fontWeight: 800 },
    totais: { flexDirection: "row", gap: 7.5, marginTop: 14, marginBottom: 11 },
    total: { flex: 1, backgroundColor: COR.gelo, borderRadius: 11, paddingVertical: 9.3, paddingHorizontal: 11 },
    totalTitulo: { fontSize: 7.4, fontWeight: 800, letterSpacing: 0.3, textTransform: "uppercase", color: COR.suave },
    totalValor: { ...titulo, fontSize: 13.5, marginTop: 2.8, marginBottom: 1 },
    totalRodape: { flexDirection: "row", alignItems: "center", gap: 2.5, fontSize: 8.4, fontWeight: 700, color: COR.suave },
    linha: { flexDirection: "row", alignItems: "center", gap: 7.5, paddingVertical: 2.8, paddingHorizontal: 9.3, fontSize: 9.8 },
    rotulo: { flex: 1 },
    valor: { width: 102, textAlign: "right" },
    percentual: { width: 50, textAlign: "right", fontSize: 8.4, fontWeight: 700, color: COR.apagado },
    rodape: { position: "absolute", left: 41, right: 41, bottom: 24, flexDirection: "row", justifyContent: "space-between", paddingTop: 13, borderTopWidth: 1, borderTopColor: COR.linha, fontSize: 7.9, color: COR.rodape },
});

// O tipo de linha decide o estilo da faixa, do rótulo e do valor, como no mockup.
const ESTILO: Record<LinhaPdf["tipo"], { faixa?: Style; rotulo?: Style; valor?: Style; percentual?: Style }> = {
    linha: { faixa: { borderBottomWidth: 1, borderBottomStyle: "dashed", borderBottomColor: COR.linha }, rotulo: { color: COR.suave }, valor: { ...titulo, fontWeight: 800 } },
    forte: { faixa: { borderBottomWidth: 1, borderBottomStyle: "dashed", borderBottomColor: COR.linha }, rotulo: { fontWeight: 800 }, valor: { ...titulo } },
    sub: { faixa: { borderBottomWidth: 1, borderBottomStyle: "dashed", borderBottomColor: COR.linha }, rotulo: { color: COR.suave }, valor: { ...titulo } },
    grupo: { faixa: { marginTop: 3.5, fontWeight: 800 }, valor: { ...titulo } },
    total: { faixa: { backgroundColor: COR.gelo, borderRadius: 7.5, fontWeight: 800, fontSize: 10.7, marginTop: 4.5, marginBottom: 1.5, paddingVertical: 5.5 }, valor: { ...titulo, fontSize: 11.6 } },
    final: { faixa: { backgroundColor: COR.lima, borderRadius: 7.5, fontWeight: 800, fontSize: 12, marginTop: 7, paddingVertical: 8 }, valor: { ...titulo, fontSize: 14 }, percentual: { color: "#3f6212" } },
};

function Seta({ direcao }: { direcao: "sobe" | "cai" }) {
    // As fontes do sistema não têm ▲ e ▼; o triângulo vai desenhado.
    return (
        <Svg width={6} height={5} viewBox="0 0 6 5">
            <Path d={direcao === "sobe" ? "M3 0 L6 5 L0 5 Z" : "M0 0 L6 0 L3 5 Z"} fill={direcao === "sobe" ? "#4f7d0c" : "#c8401f"} />
        </Svg>
    );
}

export function RelatorioPdf({ conteudo, logo }: { conteudo: ConteudoPdf; logo: string }) {
    return (
        <Document title={`${conteudo.titulo} · ${conteudo.pilula}`} author="mabi finanças" language="pt-BR">
            <Page size="A4" style={s.pagina}>
                <View style={s.topo}>
                    <View style={s.logo}>
                        {/* eslint-disable-next-line jsx-a11y/alt-text -- Image do react-pdf não tem alt; é desenho no PDF, não <img>. */}
                        <Image src={logo} style={{ width: 13.5, height: 14 }} />
                        <Text style={s.marca}>mabi <Text style={{ color: COR.apagado }}>finanças</Text></Text>
                    </View>
                    <Text>{conteudo.geradoEm}</Text>
                </View>
                <Text style={s.titulo}>{conteudo.titulo}</Text>
                <Text style={s.subtitulo}>{conteudo.subtitulo}</Text>
                <Text style={s.pilula}>{conteudo.pilula}</Text>

                <View style={s.totais}>
                    {conteudo.totais.map(({ titulo: nome, valor, rodape, seta, lima }) => (
                        <View key={nome} style={[s.total, lima ? { backgroundColor: COR.lima } : {}]}>
                            <Text style={s.totalTitulo}>{nome}</Text>
                            <Text style={s.totalValor}>{valor}</Text>
                            <View style={s.totalRodape}>
                                {seta && <Seta direcao={seta} />}
                                <Text>{rodape}</Text>
                            </View>
                        </View>
                    ))}
                </View>

                <View style={[s.linha, { fontSize: 7.4, fontWeight: 800, letterSpacing: 0.5, textTransform: "uppercase", color: COR.apagado }]}>
                    <Text style={s.rotulo}>Demonstrativo de resultado</Text>
                    <Text style={s.valor}>Valor</Text>
                    <Text style={[s.percentual, { fontSize: 7.4, fontWeight: 800 }]}>% rec. líq.</Text>
                </View>
                {conteudo.linhas.map(({ tipo, rotulo, valor, percentual }, i) => {
                    const estilo = ESTILO[tipo];
                    return (
                        <View key={`${i}-${rotulo}`} style={[s.linha, estilo.faixa ?? {}]} wrap={false}>
                            <Text style={[s.rotulo, estilo.rotulo ?? {}]}>{rotulo}</Text>
                            <Text style={[s.valor, estilo.valor ?? {}]}>{valor}</Text>
                            <Text style={[s.percentual, estilo.percentual ?? {}]}>{percentual}</Text>
                        </View>
                    );
                })}

                <View style={s.rodape} fixed>
                    <Text>{conteudo.rodape}</Text>
                    <Text render={({ pageNumber, totalPages }) => textoDaPagina(pageNumber, totalPages)} />
                </View>
            </Page>
        </Document>
    );
}

let fontesRegistradas = false;

export async function baixarRelatorioPdf(dados: RelatorioPayload): Promise<void> {
    const origem = window.location.origin;
    if (!fontesRegistradas) {
        registrarFontes((arquivo) => `${origem}/fonts/${arquivo}`);
        fontesRegistradas = true;
    }
    const documento = <RelatorioPdf conteudo={conteudoDoPdf(dados, new Date())} logo={`${origem}/marca/icone.png`} />;
    const url = URL.createObjectURL(await pdf(documento).toBlob());
    const link = document.createElement("a");
    link.href = url;
    link.download = `relatorio-financeiro-${dayjs().format("YYYY-MM-DD")}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}
