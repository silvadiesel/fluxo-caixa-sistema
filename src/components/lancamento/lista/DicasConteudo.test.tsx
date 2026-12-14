import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Dica } from "@/lib/types/dicas.types";
import type { TipoLancamento } from "@/lib/types/lancamento.types";
import type { DicasTela } from "@/lib/hooks/lancamento/useDicas";
import { DicasConteudo } from "./DicasConteudo";

function dicasTela(lista: Dica[] | undefined, extra: Partial<DicasTela> = {}): DicasTela {
    return { lista, erro: false, nomeDoMes: "dezembro", nomeDoMesAnterior: "novembro", lancar: vi.fn(), verCategoria: vi.fn(), ...extra };
}

function renderizar(tipo: TipoLancamento, dicas: DicasTela, onAcao = vi.fn()) {
    render(<DicasConteudo tipo={tipo} dicas={dicas} onAcao={onAcao} />);
    return screen.getAllByRole("listitem").map((item) => item.textContent?.replace(/\s+/g, " "));
}

const faltando: Dica = {
    tipo: "faltando",
    categorias: [
        { categoria: "Contador", modelo: { descricao: "Contador", categoria: "Contador", valor: 800 }, data: "2026-12-05" },
        { categoria: "Seguro do galpão", modelo: { descricao: "Seguro", categoria: "Seguro do galpão", valor: 300 }, data: "2026-12-08" },
        { categoria: "Água", modelo: { descricao: "Água", categoria: "Água", valor: 90 }, data: "2026-12-10" },
    ],
};

describe("DicasConteudo", () => {
    it("should write the expense tips with the mockup sentences", () => {
        const textos = renderizar("despesa", dicasTela([
            faltando,
            { tipo: "categoria", categoria: "Peças e insumos", atual: 23480, anterior: 19900, variacao: 18, diaCorte: 14 },
            { tipo: "proporcaoDespesas", percentual: 73, percentualAnterior: 68 },
            { tipo: "maior", descricao: "Folha de pagamento", valor: 18600, data: "2026-12-10" },
        ]));

        expect(screen.getByText("O que o sistema percebeu olhando suas despesas.")).toBeVisible();
        expect(textos[0]).toContain("Todo mês você lança em Contador, Seguro do galpão e Água, que ainda não têm nada em dezembro.");
        expect(textos[1]).toContain("Peças e insumos subiu 18% contra novembro até o dia 14: de R$ 19.900 para R$ 23.480.");
        expect(textos[2]).toContain("As despesas pagas já consomem 73% das entradas de dezembro. Em novembro, nesta altura do mês, eram 68%.");
        expect(textos[3]).toContain("Seu maior gasto do mês foi Folha de pagamento, R$ 18.600,00 no dia 10.");
        expect(screen.getByText("Peças e insumos", { selector: "b" })).toBeVisible();
    });

    it("should write the income tips with the mockup sentences", () => {
        const textos = renderizar("receita", dicasTela([
            { tipo: "categoria", categoria: "Venda de peças", atual: 26140, anterior: 29040, variacao: -10, diaCorte: 14 },
            { tipo: "proporcaoReceitas", percentual: 85, faltam: 12400 },
            { tipo: "maior", descricao: "Retífica de motor", valor: 11300, data: "2026-12-03" },
        ]));

        expect(screen.getByText("O que o sistema percebeu olhando suas receitas.")).toBeVisible();
        expect(textos[0]).toContain("Venda de peças caiu 10% contra novembro até o dia 14: de R$ 29.040 para R$ 26.140.");
        expect(screen.getByRole("button", { name: "Ver essas receitas" })).toBeVisible();
        expect(textos[1]).toContain("Você já recebeu 85% do que lançou em dezembro. Faltam R$ 12.400,00.");
        expect(textos[2]).toContain("Sua maior receita do mês foi Retífica de motor, R$ 11.300,00 no dia 3.");
    });

    it("should leave out the parts with nothing to compare", () => {
        const textos = renderizar("despesa", dicasTela([
            { tipo: "proporcaoDespesas", percentual: 73, percentualAnterior: null },
        ]));
        expect(textos[0]).toContain("As despesas pagas já consomem 73% das entradas de dezembro.");
        expect(textos[0]).not.toContain("Em novembro");
    });

    it("should drop the missing amount when everything was received", () => {
        const textos = renderizar("receita", dicasTela([{ tipo: "proporcaoReceitas", percentual: 100, faltam: 0 }]));
        expect(textos[0]).toContain("Você já recebeu 100% do que lançou em dezembro.");
        expect(textos[0]).not.toContain("Faltam");
    });

    it("should use the singular verb with a single missing category", () => {
        const textos = renderizar("despesa", dicasTela([{ tipo: "faltando", categorias: [faltando.categorias[0]] }]));
        expect(textos[0]).toContain("Todo mês você lança em Contador, que ainda não tem nada em dezembro.");
    });

    it("should launch a missing category and close", async () => {
        const dicas = dicasTela([faltando]);
        const onAcao = vi.fn();
        renderizar("despesa", dicas, onAcao);

        await userEvent.click(screen.getByRole("button", { name: "+ Contador" }));

        expect(dicas.lancar).toHaveBeenCalledWith(faltando.categorias[0]);
        expect(onAcao).toHaveBeenCalledOnce();
    });

    it("should show the entries of the category and close", async () => {
        const dicas = dicasTela([{ tipo: "categoria", categoria: "Peças", atual: 2, anterior: 1, variacao: 100, diaCorte: 14 }]);
        const onAcao = vi.fn();
        renderizar("despesa", dicas, onAcao);

        await userEvent.click(screen.getByRole("button", { name: "Ver essas despesas" }));

        expect(dicas.verCategoria).toHaveBeenCalledWith("Peças");
        expect(onAcao).toHaveBeenCalledOnce();
    });

    it("should tell when there is no tip, while loading and on error", () => {
        const { rerender } = render(<DicasConteudo tipo="despesa" dicas={dicasTela([])} onAcao={vi.fn()} />);
        expect(screen.getByText("Nenhuma dica para dezembro ainda.")).toBeVisible();

        rerender(<DicasConteudo tipo="despesa" dicas={dicasTela(undefined)} onAcao={vi.fn()} />);
        expect(screen.getByRole("status")).toHaveTextContent("Carregando");

        rerender(<DicasConteudo tipo="despesa" dicas={dicasTela(undefined, { erro: true })} onAcao={vi.fn()} />);
        expect(screen.getByText("Não deu para carregar as dicas.")).toBeVisible();
    });
});
