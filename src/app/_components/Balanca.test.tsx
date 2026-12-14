import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ItemResumo, ResumoTelaInicial } from "@/lib/types/resumo.types";
import { Balanca } from "./Balanca";

const item = (dados: Partial<ItemResumo>): ItemResumo => ({
    id: 1,
    tipo: "despesa",
    descricao: "Lançamento",
    categoria: "Contas fixas",
    valor: 100,
    data: "2026-12-10",
    status: "pago",
    ...dados,
});

const vazio: ResumoTelaInicial = {
    mes: "2026-12",
    entradas: { pago: 0, quantidadePagos: 0, pendente: 0, total: 0 },
    saidas: { pago: 0, quantidadePagos: 0, pendente: 0, total: 0 },
    maiorImpacto: null,
    aReceber: { valor: 0, quantidade: 0, emAtraso: 0 },
    aPagar: { valor: 0, quantidade: 0, emAtraso: 0 },
    mesAnterior: { entradas: 0, saidas: 0 },
    proximosVencimentos: [],
    ultimasReceitas: [],
    ultimasDespesas: [],
    ultimasAtividades: [],
    seisMeses: [],
};

const resumo: ResumoTelaInicial = {
    ...vazio,
    entradas: { pago: 84320, quantidadePagos: 23, pendente: 2000, total: 86320 },
    saidas: { pago: 61745.5, quantidadePagos: 1, pendente: 1500, total: 63245.5 },
    maiorImpacto: { categoria: "Peças e insumos", valor: 23480 },
    ultimasReceitas: [item({ id: 1, tipo: "receita", descricao: "Revisão do caminhão", categoria: "Serviços", valor: 4850, data: "2026-12-15" })],
    ultimasDespesas: [item({ id: 2, descricao: "Energia elétrica", valor: 1184.37, data: "2026-12-14" })],
};

const props = {
    resumo,
    erro: false,
    carregando: false,
    saldoMes: 22574.5,
    hoje: "2026-12-15",
    onNovo: () => {},
};

describe("Balanca", () => {
    it("mostra o saldo, o total recebido e pago de cada lado e o detalhe do mês", () => {
        render(<Balanca {...props} />);

        expect(screen.getByRole("region", { name: "Saldo do mês" })).toHaveTextContent("R$ 22.574,50");

        const entradas = screen.getByRole("region", { name: "Entradas do mês" });
        expect(entradas).toHaveTextContent("R$ 84.320,00");
        expect(within(entradas).getByText("23 recebidas · R$ 2.000,00 pendente · total R$ 86.320,00")).toBeInTheDocument();

        const saidas = screen.getByRole("region", { name: "Saídas do mês" });
        expect(saidas).toHaveTextContent("R$ 61.745,50");
        expect(within(saidas).getByText("1 paga · R$ 1.500,00 pendente · total R$ 63.245,50")).toBeInTheDocument();
        expect(within(saidas).getByText("maior impacto: Peças e insumos, R$ 23.480,00")).toBeInTheDocument();
    });

    it("lista as últimas receitas e despesas com quando, categoria e valor", () => {
        render(<Balanca {...props} />);

        const entradas = screen.getByRole("region", { name: "Entradas do mês" });
        expect(within(entradas).getByText("Revisão do caminhão")).toBeInTheDocument();
        expect(within(entradas).getByText("Hoje · Serviços")).toBeInTheDocument();
        expect(within(entradas).getByText("+ R$ 4.850,00")).toBeInTheDocument();

        const saidas = screen.getByRole("region", { name: "Saídas do mês" });
        expect(within(saidas).getByText("Energia elétrica")).toBeInTheDocument();
        expect(within(saidas).getByText("Ontem · Contas fixas")).toBeInTheDocument();
        expect(within(saidas).getByText("− R$ 1.184,37")).toBeInTheDocument();
    });

    it("com saldo negativo, o saldo aparece com o sinal de menos", () => {
        render(<Balanca {...props} saldoMes={-1250} />);

        expect(screen.getByRole("region", { name: "Saldo do mês" })).toHaveTextContent("−R$ 1.250,00");
    });

    it("os botões Nova receita e Nova despesa pedem o lançamento do tipo certo", async () => {
        const onNovo = vi.fn();
        render(<Balanca {...props} onNovo={onNovo} />);

        await userEvent.click(screen.getByRole("button", { name: "Nova receita" }));
        expect(onNovo).toHaveBeenLastCalledWith("receita");

        await userEvent.click(screen.getByRole("button", { name: "Nova despesa" }));
        expect(onNovo).toHaveBeenLastCalledWith("despesa");
    });

    it("sem lançamentos, cada lado diz que está vazio", () => {
        render(<Balanca {...props} resumo={vazio} saldoMes={0} />);

        expect(screen.getByText("Nenhuma receita ainda.")).toBeInTheDocument();
        expect(screen.getByText("Nenhuma despesa ainda.")).toBeInTheDocument();
    });

    it("anuncia o carregamento e troca pelo conteúdo quando o resumo chega", () => {
        const { rerender } = render(<Balanca {...props} resumo={null} saldoMes={0} carregando />);

        expect(within(screen.getByRole("region", { name: "Saldo do mês" })).getByRole("status")).toHaveTextContent("Carregando");
        // Em cada lado, o valor do mês e a lista anunciam o carregamento.
        expect(within(screen.getByRole("region", { name: "Entradas do mês" })).getAllByRole("status")).toHaveLength(2);
        expect(within(screen.getByRole("region", { name: "Saídas do mês" })).getAllByRole("status")).toHaveLength(2);
        expect(screen.queryByText("Revisão do caminhão")).toBeNull();

        rerender(<Balanca {...props} />);

        expect(screen.queryByRole("status")).toBeNull();
        expect(screen.queryByText("Carregando")).toBeNull();
        expect(screen.getByText("Revisão do caminhão")).toBeInTheDocument();
        expect(screen.getByRole("region", { name: "Saldo do mês" })).toHaveTextContent("R$ 22.574,50");
    });

    it("se o resumo falha, os dois lados avisam que não foi possível carregar", () => {
        render(<Balanca {...props} resumo={null} erro saldoMes={0} />);

        expect(screen.getAllByText("Não foi possível carregar")).toHaveLength(2);
        expect(screen.getByRole("region", { name: "Saldo do mês" })).toHaveTextContent("—");
        expect(screen.queryByRole("status")).toBeNull();
    });
});
