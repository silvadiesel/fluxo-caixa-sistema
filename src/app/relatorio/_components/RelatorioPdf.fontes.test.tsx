// @vitest-environment node
// Arquivo à parte: o registro de fontes do react-pdf é global, e aqui as fontes vêm por URL, não por data URI.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pdf } from "@react-pdf/renderer";
import { afterEach, describe, expect, it, vi } from "vitest";
import { payloadExemplo } from "../telaDeTeste";
import { conteudoDoPdf, registrarFontes, RelatorioPdf } from "./RelatorioPdf";

afterEach(() => vi.unstubAllGlobals());

describe("RelatorioPdf fonts", () => {
    it("should load the fonts again after a failed fetch", async () => {
        let redeFora = true;
        vi.stubGlobal("fetch", vi.fn(async (url: string) => {
            if (redeFora) throw new TypeError("Failed to fetch");
            return new Response(readFileSync(join(process.cwd(), "public/fonts", url.split("/").pop()!)));
        }));
        registrarFontes((arquivo) => `http://localhost/fonts/${arquivo}`);
        const gerar = () => pdf(
            <RelatorioPdf conteudo={conteudoDoPdf(payloadExemplo, new Date(2026, 11, 15))} logo={join(process.cwd(), "public/marca/icone.png")} />,
        ).toBlob();

        await expect(gerar()).rejects.toThrow();

        redeFora = false;
        const bruto = Buffer.from(await new Response(await gerar()).arrayBuffer()).toString("latin1");
        expect(bruto).toMatch(/\/BaseFont \/\w+\+Figtree/);
    }, 20_000);
});
