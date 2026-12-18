import { describe, expect, it } from "vitest";
import type { ContaCalendario } from "@/lib/types/calendario.types";
import {
    contaNaTela,
    diasDaLista,
    diasDaSemana,
    diasDoCalendario,
    intervaloDaVisao,
    moverReferencia,
    prazo,
    situacao,
    textoDoPeriodo,
    dataPorExtenso,
    textoPrazo,
    tiposResumidos,
    totaisDoDia,
    totaisDoMes,
    valorAbreviado,
    valorCurto,
} from "./calendarioUtils";

const hoje = "2026-12-15";

let proximoId = 1;
function conta(tipo: ContaCalendario["tipo"], data: string, valor = 100): ContaCalendario {
    return { id: proximoId++, tipo, data, valor, descricao: "Conta", categoria: "Geral", observacoes: "" };
}

describe("intervaloDaVisao", () => {
    it("should cover the whole month grid, from the Sunday before day 1 to the Saturday after the last day", () => {
        expect(intervaloDaVisao("mes", hoje)).toEqual({ inicio: "2026-11-29", fim: "2027-01-02" });
        expect(intervaloDaVisao("mes", "2027-02-10")).toEqual({ inicio: "2027-01-31", fim: "2027-03-06" });
    });

    it("should cover Sunday to Saturday in the week view", () => {
        expect(intervaloDaVisao("semana", hoje)).toEqual({ inicio: "2026-12-13", fim: "2026-12-19" });
    });

    it("should use the month grid in the list view", () => {
        expect(intervaloDaVisao("lista", hoje)).toEqual(intervaloDaVisao("mes", hoje));
    });
});

describe("moverReferencia", () => {
    it("should go from January 31 to the last day of February", () => {
        expect(moverReferencia("mes", "2027-01-31", 1)).toBe("2027-02-28");
    });

    it("should move a week across the year", () => {
        expect(moverReferencia("semana", "2026-12-29", 1)).toBe("2027-01-05");
    });

});

describe("textoDoPeriodo", () => {
    it("should show the month and year in the month view", () => {
        expect(textoDoPeriodo("mes", hoje)).toBe("Dezembro 2026");
    });

    it("should show the week inside one month", () => {
        expect(textoDoPeriodo("semana", hoje)).toBe("13 – 19 dez 2026");
    });

    it("should show both months when the week crosses the month", () => {
        expect(textoDoPeriodo("semana", "2026-12-02")).toBe("29 nov – 5 dez 2026");
    });

    it("should show both years when the week crosses the year", () => {
        expect(textoDoPeriodo("semana", "2026-12-30")).toBe("27 dez 2026 – 2 jan 2027");
    });

});

describe("dataPorExtenso", () => {
    it("should write the day, the month and the year", () => {
        expect(dataPorExtenso(hoje)).toBe("15 de dezembro de 2026");
    });
});

describe("prazo e situacao", () => {
    it("should describe how far the due date is", () => {
        expect(prazo("2026-12-15", hoje)).toBe("Hoje");
        expect(prazo("2026-12-16", hoje)).toBe("em 1 dia");
        expect(prazo("2026-12-17", hoje)).toBe("em 2 dias");
        expect(prazo("2026-12-14", hoje)).toBe("1 dia de atraso");
        expect(prazo("2026-12-12", hoje)).toBe("3 dias de atraso");
    });

    it("should name the delay by type", () => {
        expect(textoPrazo({ tipo: "despesa", data: "2026-12-14" }, hoje)).toBe("Vencida · 1 dia de atraso");
        expect(textoPrazo({ tipo: "receita", data: "2026-12-12" }, hoje)).toBe("Atrasada · 3 dias de atraso");
        expect(textoPrazo({ tipo: "despesa", data: "2026-12-17" }, hoje)).toBe("em 2 dias");
    });

    it("should not treat today as overdue, and should treat yesterday as overdue", () => {
        expect(situacao({ tipo: "despesa", data: "2026-12-15" }, hoje)).toBe("aPagar");
        expect(situacao({ tipo: "despesa", data: "2026-12-14" }, hoje)).toBe("vencida");
        expect(situacao({ tipo: "receita", data: "2026-12-14" }, hoje)).toBe("atrasada");
        expect(situacao({ tipo: "receita", data: "2026-12-16" }, hoje)).toBe("aReceber");
    });
});

describe("tiposResumidos", () => {
    it("should summarize only the type with more than 2 accounts", () => {
        expect(tiposResumidos(3, 1)).toEqual({ despesa: true, receita: false });
        expect(tiposResumidos(1, 4)).toEqual({ despesa: false, receita: true });
        expect(tiposResumidos(2, 1)).toEqual({ despesa: false, receita: false });
    });

    it("should summarize the type with more accounts when the day would pass 3 labels", () => {
        expect(tiposResumidos(2, 2)).toEqual({ despesa: true, receita: false });
        expect(tiposResumidos(3, 2)).toEqual({ despesa: true, receita: false });
    });
});

describe("totaisDoDia", () => {
    it("should add up each type and flag the overdue expenses", () => {
        const contas = [
            conta("despesa", "2026-12-14", 1000),
            ...[500, 1200.5, 800, 600, 394.5].map((v) => conta("despesa", "2026-12-15", v)),
            conta("receita", "2026-12-15", 640),
            conta("receita", "2026-12-15", 500),
        ];

        expect(totaisDoDia(contas.map((c) => contaNaTela(c, hoje)))).toEqual({
            aPagar: 4495,
            aReceber: 1140,
            despesas: { quantidade: 6, valor: 4495, emAtraso: true },
            receitas: { quantidade: 2, valor: 1140, emAtraso: false },
        });
    });
});

describe("totaisDoMes", () => {
    it("should ignore the grid days outside the month", () => {
        const contas = [
            conta("despesa", "2026-11-30", 300),
            conta("despesa", "2026-12-15", 189.9),
            conta("receita", "2027-01-02", 700),
        ];

        expect(totaisDoMes(contas, "2026-12")).toEqual({ aPagar: 189.9, aReceber: 0 });
    });
});

describe("valores", () => {
    it("should drop ,00 only when the cents are zero", () => {
        expect(valorCurto(189.9)).toBe("189,90");
        expect(valorCurto(4200)).toBe("4.200");
        expect(valorCurto(125000)).toBe("125.000");
    });

    it("should abbreviate as decided for the phone", () => {
        expect(valorAbreviado(980)).toBe("980");
        expect(valorAbreviado(2900)).toBe("2,9 mil");
        expect(valorAbreviado(18600)).toBe("18,6 mil");
        expect(valorAbreviado(125000)).toBe("125 mil");
        expect(valorAbreviado(1234567)).toBe("1,2 mi");
    });
});

describe("contaNaTela", () => {
    it("should carry the situation and the deadlines of the screen's today", () => {
        expect(contaNaTela(conta("despesa", "2026-12-13"), hoje)).toMatchObject({
            situacao: "vencida", emAtraso: true, prazo: "2 dias de atraso", textoPrazo: "Vencida · 2 dias de atraso",
        });
        expect(contaNaTela(conta("receita", "2026-12-18"), hoje)).toMatchObject({
            situacao: "aReceber", emAtraso: false, prazo: "em 3 dias", textoPrazo: "em 3 dias",
        });
    });
});

describe("dias do calendário", () => {
    const contas = [
        conta("despesa", "2026-11-30", 50),
        conta("despesa", "2026-12-20", 300),
        conta("receita", "2026-12-14", 640),
        conta("despesa", "2026-12-14", 189.9),
    ];
    const dias = diasDoCalendario(contas, hoje);
    const diaDe = (data: string) => dias.get(data) ?? { data, contas: [], totais: totaisDoDia([]) };

    it("should group the accounts by day with the day totals", () => {
        expect(dias.get("2026-12-14")?.totais).toMatchObject({ aPagar: 189.9, aReceber: 640 });
        expect(dias.get("2026-12-14")?.contas.every((c) => c.emAtraso)).toBe(true);
    });

    it("should list the seven days of the week, empty ones included", () => {
        expect(diasDaSemana(hoje, diaDe).map((d) => [d.data, d.contas.length])).toEqual([
            ["2026-12-13", 0], ["2026-12-14", 2], ["2026-12-15", 0], ["2026-12-16", 0],
            ["2026-12-17", 0], ["2026-12-18", 0], ["2026-12-19", 0],
        ]);
    });

    it("should list only the days of the shown month that have accounts, in order", () => {
        expect(diasDaLista(hoje, dias).map((d) => d.data)).toEqual(["2026-12-14", "2026-12-20"]);
    });
});
