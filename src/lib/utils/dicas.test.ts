import { describe, expect, it } from "vitest";
import type { Dica } from "@/lib/types/dicas.types";
import { corteDoMesAnterior, montarDicas, type LinhaDica } from "./dicas";

const hoje = "2026-12-14";

function linha(categoria: string, data: string, valor = 100, extra: Partial<LinhaDica> = {}): LinhaDica {
    return { descricao: categoria, categoria, valor, data, status: "pago", ...extra };
}

function dica<T extends Dica["tipo"]>(dicas: Dica[], tipo: T) {
    return dicas.find((d) => d.tipo === tipo) as Extract<Dica, { tipo: T }> | undefined;
}

describe("corteDoMesAnterior", () => {
    it("should keep the same day of the previous month", () => {
        expect(corteDoMesAnterior("2026-12-14")).toBe("2026-11-14");
    });

    it("should clamp to the last day of a shorter previous month", () => {
        expect(corteDoMesAnterior("2026-03-31")).toBe("2026-02-28");
        expect(corteDoMesAnterior("2028-03-30")).toBe("2028-02-29");
    });

    it("should go back to December of the previous year in January", () => {
        expect(corteDoMesAnterior("2027-01-14")).toBe("2026-12-14");
    });
});

describe("montarDicas", () => {
    it("should return an empty list with no entries", () => {
        expect(montarDicas({ tipo: "despesa", hoje, linhas: [], recebidas: { atual: 0, anterior: 0 } })).toEqual([]);
    });

    describe("faltando", () => {
        it("should list categories present in each of the 3 previous months and absent now", () => {
            const linhas = [
                linha("Contador", "2026-09-05"), linha("Contador", "2026-10-05"), linha("Contador", "2026-11-05", 800),
                linha("Água", "2026-10-10"), linha("Água", "2026-11-10"),
            ];

            expect(dica(montarDicas({ tipo: "despesa", hoje, linhas }), "faltando")).toEqual({
                tipo: "faltando",
                categorias: [{
                    categoria: "Contador",
                    modelo: { descricao: "Contador", categoria: "Contador", valor: 800 },
                    data: "2026-12-05",
                }],
            });
        });

        it("should leave out a category that already has an entry this month, even far ahead", () => {
            const linhas = [
                linha("Contador", "2026-09-05"), linha("Contador", "2026-10-05"), linha("Contador", "2026-11-05"),
                linha("Contador", "2026-12-28", 800, { status: "pendente" }),
            ];

            expect(dica(montarDicas({ tipo: "despesa", hoje, linhas }), "faltando")).toBeUndefined();
        });

        it("should ignore installments when finding recurring categories", () => {
            const linhas = [
                linha("Peças", "2026-09-05", 100, { descricao: "Motor (2/6)" }),
                linha("Peças", "2026-10-05", 100, { descricao: "Motor (3/6)" }),
                linha("Peças", "2026-11-05", 100, { descricao: "Motor (4/6)" }),
                linha("Seguro", "2026-09-08"), linha("Seguro", "2026-10-08"), linha("Seguro", "2026-11-08"),
                linha("Seguro", "2026-12-08", 300, { descricao: "Seguro (1/2)", status: "pendente" }),
            ];

            expect(dica(montarDicas({ tipo: "despesa", hoje, linhas }), "faltando")).toBeUndefined();
        });

        it("should use the most recent entry of the previous month as the model", () => {
            const linhas = [
                linha("Contador", "2026-09-05"), linha("Contador", "2026-10-05"),
                linha("Contador", "2026-11-05", 800, { descricao: "Contador nov" }),
                linha("Contador", "2026-11-20", 900, { descricao: "Contador extra" }),
            ];

            const faltando = dica(montarDicas({ tipo: "despesa", hoje, linhas }), "faltando");
            expect(faltando?.categorias).toEqual([{
                categoria: "Contador",
                modelo: { descricao: "Contador extra", categoria: "Contador", valor: 900 },
                data: "2026-12-20",
            }]);
        });

        it("should not use an installment of the previous month as the model", () => {
            const linhas = [
                linha("Contador", "2026-09-05"), linha("Contador", "2026-10-05"), linha("Contador", "2026-11-05", 800),
                linha("Contador", "2026-11-25", 50, { descricao: "Curso (1/3)" }),
            ];

            const faltando = dica(montarDicas({ tipo: "despesa", hoje, linhas }), "faltando");
            expect(faltando?.categorias[0].modelo).toEqual({ descricao: "Contador", categoria: "Contador", valor: 800 });
        });

        it("should clamp the model date to the end of the current month", () => {
            const linhas = [linha("Aluguel", "2026-08-31"), linha("Aluguel", "2026-09-30"), linha("Aluguel", "2026-10-31")];

            const faltando = dica(montarDicas({ tipo: "despesa", hoje: "2026-11-10", linhas }), "faltando");
            expect(faltando?.categorias[0].data).toBe("2026-11-30");
        });

        it("should handle January", () => {
            const linhas = [linha("Contador", "2026-10-05"), linha("Contador", "2026-11-05"), linha("Contador", "2026-12-05")];

            const faltando = dica(montarDicas({ tipo: "receita", hoje: "2027-01-14", linhas }), "faltando");
            expect(faltando?.categorias.map((c) => c.data)).toEqual(["2027-01-05"]);
        });
    });

    describe("categoria", () => {
        it("should pick the category with the biggest change in reais up to the same day", () => {
            const linhas = [
                linha("Peças", "2026-12-03", 23480, { status: "pendente" }), linha("Peças", "2026-11-04", 19900),
                linha("Peças", "2026-11-20", 5000), linha("Peças", "2026-12-20", 7000),
                linha("Água", "2026-12-02", 300), linha("Água", "2026-11-02", 100),
            ];

            expect(dica(montarDicas({ tipo: "despesa", hoje, linhas }), "categoria")).toEqual({
                tipo: "categoria", categoria: "Peças", atual: 23480, anterior: 19900, variacao: 18, diaCorte: 14,
            });
        });

        it("should only compare categories present on both sides", () => {
            const linhas = [linha("Nova", "2026-12-02", 9000), linha("Antiga", "2026-11-02", 9000)];

            expect(dica(montarDicas({ tipo: "despesa", hoje, linhas }), "categoria")).toBeUndefined();
        });

        it("should skip the category tip when nothing changed", () => {
            const linhas = [linha("Peças", "2026-12-03", 500), linha("Peças", "2026-11-03", 500)];

            expect(dica(montarDicas({ tipo: "despesa", hoje, linhas }), "categoria")).toBeUndefined();
        });
    });

    describe("proporcao", () => {
        it("should compute expense share over received income", () => {
            const linhas = [
                linha("Peças", "2026-12-03", 730), linha("Peças", "2026-12-05", 999, { status: "pendente" }),
                linha("Peças", "2026-12-20", 5000),
                linha("Peças", "2026-11-03", 1360), linha("Peças", "2026-11-25", 4000),
            ];

            const dicas = montarDicas({ tipo: "despesa", hoje, linhas, recebidas: { atual: 1000, anterior: 2000 } });
            expect(dica(dicas, "proporcaoDespesas")).toEqual({ tipo: "proporcaoDespesas", percentual: 73, percentualAnterior: 68 });
        });

        it("should drop the expense share without received income", () => {
            const linhas = [linha("Peças", "2026-12-03", 730)];

            expect(dica(montarDicas({ tipo: "despesa", hoje, linhas, recebidas: { atual: 0, anterior: 2000 } }), "proporcaoDespesas"))
                .toBeUndefined();
        });

        it("should leave out the previous share when nothing was received back then", () => {
            const linhas = [linha("Peças", "2026-12-03", 730)];

            expect(dica(montarDicas({ tipo: "despesa", hoje, linhas, recebidas: { atual: 1000, anterior: 0 } }), "proporcaoDespesas"))
                .toEqual({ tipo: "proporcaoDespesas", percentual: 73, percentualAnterior: null });
        });

        it("should compute received share for income", () => {
            const linhas = [
                linha("Serviços", "2026-12-03", 8500), linha("Serviços", "2026-12-28", 1500, { status: "pendente" }),
            ];

            expect(dica(montarDicas({ tipo: "receita", hoje, linhas }), "proporcaoReceitas"))
                .toEqual({ tipo: "proporcaoReceitas", percentual: 85, faltam: 1500 });
        });
    });

    it("should not round up to 100% while something is still missing", () => {
        const linhas = [
            linha("Serviços", "2026-12-03", 9998), linha("Serviços", "2026-12-28", 2, { status: "pendente" }),
        ];

        expect(dica(montarDicas({ tipo: "receita", hoje, linhas }), "proporcaoReceitas"))
            .toEqual({ tipo: "proporcaoReceitas", percentual: 99, faltam: 2 });
    });

    describe("maior", () => {
        it("should pick the biggest entry of the month, earliest on ties", () => {
            const linhas = [
                linha("Pessoal", "2026-12-20", 18600, { descricao: "Folha extra", status: "pendente" }),
                linha("Pessoal", "2026-12-10", 18600, { descricao: "Folha de pagamento" }),
                linha("Peças", "2026-12-02", 900),
                linha("Pessoal", "2026-11-10", 50000),
            ];

            expect(dica(montarDicas({ tipo: "despesa", hoje, linhas }), "maior"))
                .toEqual({ tipo: "maior", descricao: "Folha de pagamento", valor: 18600, data: "2026-12-10" });
        });
    });

    it("should list the tips in the mockup order", () => {
        const linhas = [
            linha("Contador", "2026-09-05"), linha("Contador", "2026-10-05"), linha("Contador", "2026-11-05"),
            linha("Peças", "2026-12-03", 600), linha("Peças", "2026-11-03", 500),
        ];

        expect(montarDicas({ tipo: "receita", hoje, linhas }).map((d) => d.tipo))
            .toEqual(["faltando", "categoria", "proporcaoReceitas", "maior"]);
    });
});
