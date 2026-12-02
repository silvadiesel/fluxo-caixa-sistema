import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ItemResumo, ResumoTelaInicial } from "@/lib/types/resumo.types";
import { EntrouSaiu } from "./_components/celular/EntrouSaiu";
import { FileiraTotais } from "./_components/celular/FileiraTotais";
import { TopoSaldo } from "./_components/celular/TopoSaldo";
import { UltimasAtividades } from "./_components/celular/UltimasAtividades";
import { VencimentosCelular } from "./_components/celular/VencimentosCelular";

const item = (dados: Partial<ItemResumo>): ItemResumo => ({
    id: 1,
    tipo: "despesa",
    descricao: "Lançamento",
    categoria: "Contas",
    valor: 100,
    data: "2026-12-15",
    status: "pago",
    ...dados,
});

const resumo: ResumoTelaInicial = {
    mes: "2026-12",
    entradas: { pago: 84320, quantidadePagos: 23, pendente: 2000, total: 86320 },
    saidas: { pago: 61745.5, quantidadePagos: 41, pendente: 1500, total: 63245.5 },
    maiorImpacto: null,
    aReceber: { valor: 12400, quantidade: 5, emAtraso: 0 },
    aPagar: { valor: 9870, quantidade: 7, emAtraso: 1 },
    mesAnterior: { entradas: 75280, saidas: 59365.5 },
    proximosVencimentos: [
        item({ id: 9, descricao: "Aluguel do galpão", categoria: "Aluguel", valor: 4200, data: "2026-12-14", status: "pendente" }),
        item({ id: 10, descricao: "Fornecedor Bosch", categoria: "Peças e insumos", valor: 2870, data: "2026-12-15", status: "pendente" }),
        item({ id: 11, tipo: "receita", descricao: "Revisão frota Transvale", categoria: "Serviços", valor: 5200, data: "2026-12-18", status: "pendente" }),
    ],
    ultimasReceitas: [],
    ultimasDespesas: [],
    ultimasAtividades: [
        item({ id: 1, tipo: "receita", descricao: "Retífica de motor MB 1620", categoria: "Serviços", valor: 6800 }),
        item({ id: 2, descricao: "Fornecedor Bosch", categoria: "Peças e insumos", valor: 2870 }),
        item({ id: 3, tipo: "receita", descricao: "Troca de bicos injetores", categoria: "Serviços", valor: 3450, data: "2026-12-14" }),
        item({ id: 4, descricao: "Combustível", categoria: "Frota", valor: 420, data: "2026-12-14" }),
    ],
    seisMeses: [],
};

// O mesmo formato que `useTelaInicial()` devolve, com os números do mockup.
const telaInicial = {
    carregando: false,
    erro: false,
    resumo,
    nome: "Larissa Silva",
    hoje: "2026-12-15",
    mesNome: "dezembro",
    mesAnteriorNome: "novembro",
    saldoMes: 22574.5,
    saldoPrevisto: 25104.5,
    variacaoEntradas: 12,
    variacaoSaidas: 4,
    diferencaSaldo: 6659.5,
    abrirNovo: vi.fn(),
};

function Topo(props: Partial<Parameters<typeof TopoSaldo>[0]> = {}) {
    const t = telaInicial;
    return (
        <TopoSaldo
            nome={t.nome}
            mesNome={t.mesNome}
            mesAnteriorNome={t.mesAnteriorNome}
            saldoMes={t.saldoMes}
            diferencaSaldo={6310}
            erro={false}
            {...props}
        />
    );
}

describe("Tela inicial no celular", () => {
    it("o topo mostra o mês, o saldo e a comparação com o mês anterior", () => {
        render(<Topo />);

        expect(screen.getByRole("heading", { name: "Olá, Larissa Silva" })).toBeInTheDocument();
        expect(screen.getByText("Seu caixa em dezembro")).toBeInTheDocument();
        expect(screen.getByText("R$ 22.574,50")).toBeInTheDocument();
        expect(screen.getByText("▲ R$ 6.310 a mais que em novembro")).toBeInTheDocument();
    });

    it("com saldo negativo, o valor e a comparação aparecem com o sinal de menos", () => {
        render(<Topo saldoMes={-1500} diferencaSaldo={-2400} />);

        expect(screen.getByText("−R$ 1.500,00")).toBeInTheDocument();
        expect(screen.getByText("▼ R$ 2.400 a menos que em novembro")).toBeInTheDocument();
    });

    it("se o resumo falha, o topo avisa que não foi possível carregar", () => {
        render(<Topo saldoMes={null} diferencaSaldo={null} erro />);

        expect(screen.getByText("—")).toBeInTheDocument();
        expect(screen.getByText("Não foi possível carregar")).toBeInTheDocument();
    });

    it("o círculo com as iniciais leva para a configuração", () => {
        render(<Topo />);

        const circulo = screen.getByRole("link", { name: "Configurações" });
        expect(circulo).toHaveAttribute("href", "/configuracao");
        expect(circulo).toHaveTextContent("LS");
    });

    it("a lupa abre a busca", async () => {
        const user = userEvent.setup();
        const onAbrirBusca = vi.fn();
        render(<Topo onAbrirBusca={onAbrirBusca} />);

        await user.click(screen.getByRole("button", { name: "Buscar" }));
        expect(onAbrirBusca).toHaveBeenCalledOnce();
    });

    it("sem quem abra a busca, a lupa não aparece", () => {
        render(<Topo />);

        expect(screen.queryByRole("button", { name: "Buscar" })).not.toBeInTheDocument();
    });

    it("Entrou e Saiu mostram a quantidade, a variação e o valor com centavos", () => {
        const t = telaInicial;
        render(
            <EntrouSaiu
                entradas={t.resumo.entradas}
                saidas={t.resumo.saidas}
                variacaoEntradas={t.variacaoEntradas}
                variacaoSaidas={t.variacaoSaidas}
                erro={false}
            />,
        );

        expect(screen.getByText("23 receitas · ▲ 12%")).toBeInTheDocument();
        expect(screen.getByText("R$ 84.320,00")).toBeInTheDocument();
        expect(screen.getByText("41 despesas · ▲ 4%")).toBeInTheDocument();
        expect(screen.getByText("R$ 61.745,50")).toBeInTheDocument();
    });

    it("a fileira mostra a receber, a pagar e o saldo previsto", () => {
        const t = telaInicial;
        render(
            <FileiraTotais
                aReceber={t.resumo.aReceber}
                aPagar={t.resumo.aPagar}
                saldoPrevisto={t.saldoPrevisto}
                erro={false}
            />,
        );

        const aPagar = screen.getByRole("region", { name: "A pagar" });
        expect(within(aPagar).getByText("R$ 9.870")).toBeInTheDocument();
        expect(within(aPagar).getByText("1 vencida")).toBeInTheDocument();
        const previsto = screen.getByRole("region", { name: "Saldo previsto" });
        expect(within(previsto).getByText("R$ 25.105")).toBeInTheDocument();
    });

    it("os vencimentos não têm Paguei nem Recebi e levam para a agenda", () => {
        const t = telaInicial;
        render(<VencimentosCelular itens={t.resumo.proximosVencimentos} hoje={t.hoje} erro={false} />);

        expect(screen.getByText("Aluguel · venceu ontem")).toBeInTheDocument();
        expect(screen.getByText("Peças e insumos · hoje")).toBeInTheDocument();
        expect(screen.getByText("Serviços · em 3 dias")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /Paguei|Recebi/ })).not.toBeInTheDocument();
        expect(screen.getByRole("link", { name: "ver agenda" })).toHaveAttribute("href", "/calendario");
    });

    it("sem pendências, os vencimentos dizem que não há nada pendente", () => {
        render(<VencimentosCelular itens={[]} hoje="2026-12-15" erro={false} />);

        expect(screen.getByText("Nada pendente.")).toBeInTheDocument();
    });

    it("as últimas atividades misturam receitas e despesas e levam para a lista", () => {
        const t = telaInicial;
        render(<UltimasAtividades itens={t.resumo.ultimasAtividades} hoje={t.hoje} erro={false} />);

        const linhas = screen.getAllByRole("listitem");
        expect(linhas).toHaveLength(4);
        expect(linhas[0]).toHaveTextContent("Retífica de motor MB 1620");
        expect(linhas[0]).toHaveTextContent("Serviços · hoje");
        expect(linhas[0]).toHaveTextContent("+ R$ 6.800,00");
        expect(linhas[1]).toHaveTextContent("− R$ 2.870,00");
        expect(linhas[3]).toHaveTextContent("Frota · ontem");
        expect(screen.getByRole("link", { name: "ver todas" })).toHaveAttribute("href", "/despesa");
    });

    it("descrição longa leva o texto inteiro no title", () => {
        const longa = "Revisão completa ".repeat(8).slice(0, 120);
        render(<UltimasAtividades itens={[item({ descricao: longa })]} hoje="2026-12-15" erro={false} />);

        expect(screen.getByTitle(longa)).toHaveTextContent(longa);
    });

    it("se o resumo falha, as listas avisam que não foi possível carregar", () => {
        render(
            <>
                <VencimentosCelular itens={undefined} hoje="2026-12-15" erro />
                <UltimasAtividades itens={undefined} hoje="2026-12-15" erro />
            </>,
        );

        expect(screen.getAllByText("Não foi possível carregar")).toHaveLength(2);
    });
});
