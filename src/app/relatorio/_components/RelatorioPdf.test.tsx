// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pdf } from "@react-pdf/renderer";
import { describe, expect, it } from "vitest";
import { payloadExemplo } from "../telaDeTeste";
import { conteudoDoPdf, registrarFontes, RelatorioPdf, textoDaPagina } from "./RelatorioPdf";

const geradoEm = new Date(2026, 11, 15, 14, 32);
const textos = (conteudo: ReturnType<typeof conteudoDoPdf>) => JSON.stringify(conteudo);
const dataUri = (arquivo: string, tipo: string) =>
    `data:${tipo};base64,${readFileSync(join(process.cwd(), "public", arquivo)).toString("base64")}`;

describe("conteudoDoPdf", () => {
    it("should show the title, the period pill and when it was generated", () => {
        const conteudo = conteudoDoPdf(payloadExemplo, geradoEm);

        expect(conteudo.geradoEm).toBe("Gerado em 15/12/2026 às 14:32");
        expect(conteudo.titulo).toBe("Relatório financeiro");
        expect(conteudo.pilula).toBe("Mês atual · 01/12/2026 até 31/12/2026");
        expect(conteudo.rodape).toBe("Relatório gerado automaticamente pelo Sistema de Fluxo de Caixa");
        expect(textoDaPagina(1, 1)).toBe("Página 1 de 1");
    });

    it("should bring the four totals with the comparison and the margins", () => {
        const { totais } = conteudoDoPdf(payloadExemplo, geradoEm);

        expect(totais.map(({ titulo }) => titulo)).toEqual(["Receita líquida", "Lucro bruto", "Resultado operacional", "Lucro"]);
        expect(totais[0]).toMatchObject({ valor: "R$\u00a079.260,00", rodape: "12% contra novembro", seta: "sobe" });
        expect(totais[3]).toMatchObject({ valor: "R$\u00a022.574,50", rodape: "Margem 28,5%", lima: true });
    });

    it("should list the whole DRE with every group open, including the loose categories", () => {
        const { linhas } = conteudoDoPdf(payloadExemplo, geradoEm);

        expect(linhas).toContainEqual(expect.objectContaining({ tipo: "grupo", rotulo: "Despesas operacionais", valor: "− R$\u00a032.984,00" }));
        expect(linhas).toContainEqual(expect.objectContaining({ tipo: "sub", rotulo: "(-) Seguros", valor: "R$\u00a0640,00", percentual: "0,8%" }));
        expect(linhas.at(-1)).toMatchObject({ tipo: "final", rotulo: "Lucro", valor: "R$\u00a022.574,50" });
    });

    it("should leave out the indicators, the charts and the R$ 100 split", () => {
        const conteudo = textos(conteudoDoPdf(payloadExemplo, geradoEm));
        expect(conteudo).not.toMatch(/Indicadores|Evolução|De cada R\$ 100/);
    });
});

describe("RelatorioPdf", () => {
    it("should fit on a single page with the system fonts embedded", async () => {
        registrarFontes((arquivo) => dataUri(`fonts/${arquivo}`, "font/ttf"));
        const documento = (
            <RelatorioPdf conteudo={conteudoDoPdf(payloadExemplo, geradoEm)} logo={join(process.cwd(), "public/marca/icone.png")} />
        );

        const blob = await pdf(documento).toBlob();
        const bruto = Buffer.from(await new Response(blob).arrayBuffer()).toString("latin1");

        expect(bruto.startsWith("%PDF")).toBe(true);
        expect(bruto.match(/\/Type \/Page\b/g)).toHaveLength(1);
        expect(bruto).toMatch(/\/BaseFont \/\w+\+Figtree/);
        expect(bruto).toMatch(/\/BaseFont \/\w+\+BricolageGrotesque/);
        expect(bruto).not.toMatch(/Helvetica/);
    }, 20_000);
});
