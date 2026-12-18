import { describe, expect, it } from "vitest";
import type { ItemResumo } from "@/lib/types/resumo.types";
import {
    diasAte,
    dinheiroDoItem,
    iniciais,
    mesesAnteriores,
    moeda,
    moedaInteira,
    rotuloQuando,
    variacaoPercentual,
} from "./resumoUtils";

describe("mesesAnteriores", () => {
    it("atravessa a virada de ano", () => {
        expect(mesesAnteriores("2026-01", 6)).toEqual([
            "2025-08",
            "2025-09",
            "2025-10",
            "2025-11",
            "2025-12",
            "2026-01",
        ]);
    });
});

describe("variacaoPercentual", () => {
    it("devolve a variação em porcentagem", () => {
        expect(variacaoPercentual(112, 100)).toBe(12);
    });

    it("devolve null quando o mês anterior é zero", () => {
        expect(variacaoPercentual(5, 0)).toBeNull();
    });
});

describe("rotuloQuando", () => {
    it("diz Hoje, Ontem ou o dia com o mês abreviado", () => {
        expect(rotuloQuando("2026-12-15", "2026-12-15")).toBe("Hoje");
        expect(rotuloQuando("2026-12-14", "2026-12-15")).toBe("Ontem");
        expect(rotuloQuando("2026-12-12", "2026-12-15")).toBe("12 dez");
    });
});

describe("diasAte", () => {
    it("é negativo para data que já passou", () => {
        expect(diasAte("2026-12-14", "2026-12-15")).toBe(-1);
    });
});

describe("moeda e moedaInteira", () => {
    it("ligam o R$ ao número com espaço não separável, para o valor nunca quebrar de linha", () => {
        expect(moeda(1254989.77)).toBe("R$\u00a01.254.989,77");
        expect(moedaInteira(12400)).toBe("R$\u00a012.400");
    });
});

describe("iniciais", () => {
    it.each([
        ["Larissa Souza Lima", 2, "LL"],
        ["larissa", 2, "L"],
        ["  ", 2, "U"],
        ["Larissa Souza", 1, "L"],
    ] as const)("%s com %s letra(s) vira %s", (nome, quantidade, esperado) => {
        expect(iniciais(nome, quantidade)).toBe(esperado);
    });

    it("usa duas letras por padrão", () => {
        expect(iniciais("Ana Paula")).toBe("AP");
    });
});

describe("dinheiroDoItem", () => {
    const item: ItemResumo = {
        id: 1,
        tipo: "receita",
        descricao: "Venda",
        categoria: "Serviços",
        valor: 1500,
        data: "2026-12-01",
        status: "pago",
    };

    it("põe + na receita e − na despesa, antes do valor", () => {
        expect(dinheiroDoItem(item)).toBe("+ R$\u00a01.500,00");
        expect(dinheiroDoItem({ ...item, tipo: "despesa" })).toBe("− R$\u00a01.500,00");
    });
});
