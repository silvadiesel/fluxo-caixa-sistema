import { describe, expect, it } from "vitest";
import { mesmoNomeDeCategoria, normalizeCategoriaNome } from "./normalizeCategoria";

describe("normalizeCategoriaNome", () => {
    it.each([
        ["IPVA do caminhão", "IPVA do caminhão"],
        ["  óleo   e lubrificantes ", "Óleo e lubrificantes"],
        ["Pró-labore", "Pró-labore"],
        ["   ", ""],
    ])("should keep what was typed in %j, only tidying spaces and the first letter", (nome, esperado) => {
        expect(normalizeCategoriaNome(nome)).toBe(esperado);
    });
});

describe("mesmoNomeDeCategoria", () => {
    it("should treat names that differ only in letter case as the same", () => {
        expect(mesmoNomeDeCategoria("Óleo e Lubrificantes", "óleo e lubrificantes")).toBe(true);
        expect(mesmoNomeDeCategoria("IPVA", "Ipva")).toBe(true);
    });

    it("should tell different names apart", () => {
        expect(mesmoNomeDeCategoria("Aluguel", "Aluguel do galpão")).toBe(false);
    });
});
