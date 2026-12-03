import { describe, expect, it } from "vitest";
import { estaEm, TELAS_CELULAR } from "./telas";

describe("estaEm", () => {
    it.each([
        ["/", "/", true],
        ["/receita", "/", false],
        ["/receita", "/receita", true],
        ["/receita/123", "/receita", true],
        ["/receitas", "/receita", false],
    ])("%s está em %s: %s", (pathname, rota, esperado) => {
        expect(estaEm(pathname, rota)).toBe(esperado);
    });

    it("aceita várias rotas", () => {
        expect(estaEm("/receita", ["/despesa", "/receita"])).toBe(true);
        expect(estaEm("/calendario", ["/despesa", "/receita"])).toBe(false);
    });
});

it("should open receipts from Lançamentos and match the expense route", () => {
    const lancamentos = TELAS_CELULAR.find((tela) => tela.nome === "Lançamentos")!;
    expect(lancamentos.href).toBe("/receita");
    expect(estaEm("/despesa", lancamentos.rotas ?? lancamentos.href)).toBe(true);
});
