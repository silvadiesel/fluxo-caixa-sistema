import { afterEach, describe, expect, it, vi } from "vitest";
import { EVENTO_REAPLICAR_FILTROS, irParaUrl, lerFiltrosUrl, urlDaLista, urlsDosTipos } from "./filtrosUrl";
import { periodoDaUrl } from "./periodo";

describe("urlsDosTipos", () => {
    it.each([
        {
            periodo: { de: "2026-03", ate: "2026-05" },
            query: "mes=3&ano=2026&ate=2026-05",
        },
        {
            periodo: { de: "2026-12", ate: "2026-12" },
            query: "mes=12&ano=2026",
        },
        {
            periodo: { de: "2025-11", ate: "2026-02" },
            query: "mes=11&ano=2025&ate=2026-02",
        },
    ])("should build both links and read back $query", ({ periodo, query }) => {
        const hrefs = urlsDosTipos(periodo);

        expect(hrefs).toEqual({ despesa: `/despesa?${query}`, receita: `/receita?${query}` });
        for (const href of Object.values(hrefs)) {
            const { searchParams } = new URL(href, "https://example.com");
            expect(periodoDaUrl(lerFiltrosUrl(searchParams), "2026-06-15")).toEqual(periodo);
        }
    });
});

describe("lerFiltrosUrl", () => {
    it("should return the four filters when all are valid", () => {
        expect(
            lerFiltrosUrl(new URLSearchParams("mes=12&ano=2026&texto=bosch&status=pendente"))
        ).toEqual({ mes: "12", ano: "2026", texto: "bosch", status: "pendente" });
    });

    it("should accept mes=todos", () => {
        expect(lerFiltrosUrl(new URLSearchParams("mes=todos"))).toEqual({ mes: "todos" });
    });

    it("should read the end month of a range", () => {
        expect(lerFiltrosUrl(new URLSearchParams("mes=3&ano=2026&ate=2026-05"))).toEqual({
            mes: "3", ano: "2026", ate: "2026-05",
        });
    });

    it("should ignore an invalid end month", () => {
        expect(lerFiltrosUrl(new URLSearchParams("ate=2026-13"))).toEqual({});
    });

    it("should ignore invalid mes, ano and status", () => {
        expect(lerFiltrosUrl(new URLSearchParams("mes=13&ano=abc&status=x"))).toEqual({});
        expect(lerFiltrosUrl(new URLSearchParams("mes=0&ano=20260"))).toEqual({});
    });

    it("should read the overdue filter only when it is 1", () => {
        expect(lerFiltrosUrl(new URLSearchParams("atrasadas=1"))).toEqual({ atrasadas: true });
        expect(lerFiltrosUrl(new URLSearchParams("atrasadas=sim"))).toEqual({});
    });

    it("should return nothing for an empty query", () => {
        expect(lerFiltrosUrl(new URLSearchParams(""))).toEqual({});
    });

    it("should cut texto at 200 characters", () => {
        const longo = "a".repeat(250);
        expect(lerFiltrosUrl(new URLSearchParams({ texto: longo })).texto).toBe(
            "a".repeat(200)
        );
    });
});

describe("urlDaLista", () => {
    it("should include the end month in a range link", () => {
        expect(urlDaLista("receita", { mes: "11", ano: "2025", ate: "2026-02" })).toBe(
            "/receita?mes=11&ano=2025&ate=2026-02"
        );
    });

    it("should build the list url with only the given filters", () => {
        expect(urlDaLista("despesa", { mes: "todos", status: "pendente" })).toBe(
            "/despesa?mes=todos&status=pendente"
        );
    });

    it("should keep the order mes, ano, texto, status", () => {
        expect(
            urlDaLista("receita", { status: "pago", texto: "Internet", ano: "2026", mes: "12" })
        ).toBe("/receita?mes=12&ano=2026&texto=Internet&status=pago");
    });

    it("should return the bare path when there is no filter", () => {
        expect(urlDaLista("receita", {})).toBe("/receita");
    });

    it("should encode special characters and read them back unchanged", () => {
        const texto = "Peças & serviços 100% ok";
        const url = urlDaLista("despesa", { mes: "todos", texto });
        expect(url).not.toContain(" & ");
        const query = url.split("?")[1];
        expect(lerFiltrosUrl(new URLSearchParams(query))).toEqual({ mes: "todos", texto });
    });
});

describe("irParaUrl", () => {
    afterEach(() => window.history.replaceState(null, "", "/"));

    it("should navigate when the screen is on another url", () => {
        window.history.replaceState(null, "", "/despesa");
        const push = vi.fn();

        irParaUrl(push, "/despesa?atrasadas=1");

        expect(push).toHaveBeenCalledExactlyOnceWith("/despesa?atrasadas=1");
    });

    it("should ask the open list to apply the url filters again when it is already on that url", () => {
        window.history.replaceState(null, "", "/despesa?atrasadas=1");
        const push = vi.fn();
        const aviso = vi.fn();
        window.addEventListener(EVENTO_REAPLICAR_FILTROS, aviso);

        irParaUrl(push, "/despesa?atrasadas=1");

        window.removeEventListener(EVENTO_REAPLICAR_FILTROS, aviso);
        expect(aviso).toHaveBeenCalledOnce();
        expect(push).not.toHaveBeenCalled();
    });
});
