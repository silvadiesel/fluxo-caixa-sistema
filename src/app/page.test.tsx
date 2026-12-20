import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BuscaProvider } from "@/components/busca-global/BuscaProvider";
import type { ItemResumo, ResumoTelaInicial } from "@/lib/types/resumo.types";
import { definirTelaLarga } from "../../vitest.setup";
import HomePage from "./page";

const abrirNovo = vi.hoisted(() => vi.fn());

vi.mock("@/lib/hooks/useLancamento", () => ({
    useLancamento: () => ({ abrirNovo, abrirEdicao: vi.fn(), versao: 0 }),
}));

vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({
        user: { id: 1, nome: "Larissa", email: "dev@mabi.local" },
        isAuthenticated: true,
        isLoading: false,
    }),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
const inv = vi.hoisted(() => ({ ativo: false, investimentos: [] as import("@/lib/types/investimento.types").Investimento[] }));
vi.mock("@/lib/hooks/useInvestimentos", () => ({
    useInvestimentos: () => ({
        ...inv, carregando: false, erro: false, definirAtivo: vi.fn(), criar: vi.fn(), editar: vi.fn(), excluir: vi.fn(),
        anotarValor: vi.fn(), corrigirValor: vi.fn(), excluirValor: vi.fn(),
    }),
}));


vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const item = (dados: Partial<ItemResumo>): ItemResumo => ({
    id: 1,
    tipo: "despesa",
    descricao: "Lançamento",
    categoria: "Contas fixas",
    valor: 100,
    data: "2026-12-15",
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

const descricaoLonga = "Revisão completa ".repeat(8).slice(0, 120);

const resumo: ResumoTelaInicial = {
    ...vazio,
    entradas: { pago: 84320, quantidadePagos: 23, pendente: 2000, total: 86320 },
    saidas: { pago: 61745.5, quantidadePagos: 41, pendente: 1500, total: 63245.5 },
    maiorImpacto: { categoria: "Peças e insumos", valor: 23480 },
    aReceber: { valor: 12400, quantidade: 5, emAtraso: 0 },
    aPagar: { valor: 9870, quantidade: 7, emAtraso: 1 },
    mesAnterior: { entradas: 75000, saidas: 60000 },
    proximosVencimentos: [
        item({ id: 9, descricao: "Internet", valor: 189.9, data: "2026-12-14", status: "pendente" }),
        item({ id: 10, descricao: "Aluguel do galpão", valor: 4200, data: "2026-12-17", status: "pendente" }),
    ],
    ultimasReceitas: [
        item({ id: 1, tipo: "receita", descricao: descricaoLonga, categoria: "Serviços", valor: 4850 }),
    ],
    ultimasDespesas: [item({ id: 2, descricao: "Energia elétrica", valor: 1184.37, data: "2026-12-12" })],
};

let resposta: ResumoTelaInicial;

beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 15, 10, 0));
    resposta = resumo;
    inv.ativo = false;
    inv.investimentos = [];
    abrirNovo.mockClear();
    vi.stubGlobal(
        "fetch",
        vi.fn(async () => ({ ok: true, json: async () => ({ data: resposta }) })),
    );
});

afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

// Valor grande ("R$" e centavos menores) e "· vencida" (fora do corte da descrição) ficam em
// elementos separados; vale o texto que a pessoa lê.
const textoInteiro = (texto: string) => (_: string, el: Element | null) =>
    el?.textContent === texto && Array.from(el.children).every((filho) => filho.textContent !== texto);

// O jsdom não aplica CSS: a versão do computador e a do celular aparecem juntas, então o texto
// que existe nas duas é procurado com `getAll`.
describe("Tela inicial", () => {
    it("cumprimenta pelo nome", async () => {
        render(<HomePage />, { wrapper: BuscaProvider });

        expect(await screen.findAllByRole("heading", { name: "Olá, Larissa" })).toHaveLength(2);
        expect(screen.getByText("Dezembro de 2026")).toBeInTheDocument();
    });

    it("mostra as entradas do mês e o saldo", async () => {
        render(<HomePage />, { wrapper: BuscaProvider });

        const entradas = screen.getByRole("region", { name: "Entradas do mês" });
        expect(await within(entradas).findByText(textoInteiro("R$ 84.320,00"))).toBeInTheDocument();
        const saldo = screen.getByRole("region", { name: "Saldo do mês" });
        expect(within(saldo).getByText("R$ 22.574,50")).toBeInTheDocument();
    });

    it("mostra a categoria de maior impacto nas saídas", async () => {
        render(<HomePage />, { wrapper: BuscaProvider });

        expect(
            await screen.findByText("maior impacto: Peças e insumos, R$ 23.480,00"),
        ).toBeInTheDocument();
    });

    it("mostra as despesas pendentes e quantas venceram", async () => {
        render(<HomePage />, { wrapper: BuscaProvider });

        // Computador e celular: os dois cartões "A pagar" mostram os mesmos selos.
        for (const aPagar of await screen.findAllByRole("region", { name: "A pagar" })) {
            expect(await within(aPagar).findByText("7 pendentes")).toBeInTheDocument();
            expect(within(aPagar).getByText("1 vencida")).toBeInTheDocument();
        }
    });

    it("marca a conta vencida nos próximos vencimentos", async () => {
        render(<HomePage />, { wrapper: BuscaProvider });

        expect(await screen.findByText(textoInteiro("Internet · vencida"))).toHaveAttribute(
            "title",
            "Internet · vencida",
        );
        expect(screen.getAllByText("Aluguel do galpão")).toHaveLength(2);
    });

    it("os botões Nova receita e Nova despesa abrem o lançamento do tipo certo", async () => {
        const user = userEvent.setup();
        render(<HomePage />, { wrapper: BuscaProvider });

        await user.click(await screen.findByRole("button", { name: "Nova receita" }));
        expect(abrirNovo).toHaveBeenLastCalledWith("receita");

        await user.click(screen.getByRole("button", { name: "Nova despesa" }));
        expect(abrirNovo).toHaveBeenLastCalledWith("despesa");
    });

    it("cada mês dos últimos 6 meses diz entradas, saídas e saldo", async () => {
        resposta = { ...resumo, seisMeses: [{ mes: "2026-12", entradas: 84320, saidas: 61745.5 }] };
        render(<HomePage />, { wrapper: BuscaProvider });

        const mes = await screen.findByRole("img", {
            name: /^dezembro: entradas R\$\s84\.320,00, saídas R\$\s61\.745,50, saldo R\$\s22\.574,50$/,
        });
        await userEvent.setup().hover(mes);
        expect(screen.getByRole("tooltip")).toHaveTextContent(/Entradas.*84\.320,00.*Saídas.*61\.745,50.*Saldo.*22\.574,50/);
    });

    it("descrição longa leva o texto inteiro no title", async () => {
        render(<HomePage />, { wrapper: BuscaProvider });

        const descricao = await screen.findByTitle(descricaoLonga);
        expect(descricao).toHaveTextContent(descricaoLonga);
        expect(descricaoLonga).toHaveLength(120);
    });

    it("sem lançamentos, as listas dizem que estão vazias", async () => {
        resposta = vazio;
        render(<HomePage />, { wrapper: BuscaProvider });

        expect(await screen.findByText("Nenhuma receita ainda.")).toBeInTheDocument();
        expect(screen.getByText("Nenhuma despesa ainda.")).toBeInTheDocument();
        expect(screen.getAllByText("Nada pendente.")).toHaveLength(2);
    });

    it("se o resumo falha, os blocos avisam que não foi possível carregar", async () => {
        vi.stubGlobal(
            "fetch",
            vi.fn(async () => ({ ok: false, json: async () => ({ error: "x" }) })),
        );
        render(<HomePage />, { wrapper: BuscaProvider });

        expect((await screen.findAllByText("Não foi possível carregar")).length).toBeGreaterThan(0);
    });

    it("o campo Buscar em tudo abre a busca global", async () => {
        const user = userEvent.setup();
        render(<HomePage />, { wrapper: BuscaProvider });

        await user.click(screen.getByRole("button", { name: /Buscar em tudo/ }));

        expect(screen.getByPlaceholderText("Buscar receitas, despesas, páginas e ações…")).toHaveFocus();
    });

    it("a lupa do topo do celular abre a busca em tela cheia", async () => {
        definirTelaLarga(false);
        const user = userEvent.setup();
        render(<HomePage />, { wrapper: BuscaProvider });

        await user.click(screen.getByRole("button", { name: "Buscar" }));

        expect(screen.getByPlaceholderText("Buscar em tudo…")).toHaveFocus();
        expect(screen.getByRole("button", { name: "Voltar" })).toBeInTheDocument();
    });
});

describe("HomePage with the Guardado area", () => {
    const cofrinho = { id: 1, nome: "Cofrinho Nubank", tipo: "cofrinho" as const, valores: [{ id: 1, valor: 3240, data: "2026-12-10" }] };

    it("should not show Guardado while the area is off", async () => {
        inv.investimentos = [cofrinho];
        render(<HomePage />, { wrapper: BuscaProvider });

        await screen.findAllByRole("heading", { name: "Olá, Larissa" });
        expect(screen.queryByText("Guardado")).not.toBeInTheDocument();
    });

    it("should show the strip with the total and open the panel when the area is on", async () => {
        definirTelaLarga(true);
        inv.ativo = true;
        inv.investimentos = [cofrinho];
        render(<HomePage />, { wrapper: BuscaProvider });

        expect(screen.getByRole("heading", { name: "Guardado" })).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Abrir" }));
        expect(screen.getByRole("dialog", { name: "Guardado" })).toBeVisible();
    });
});

describe("HomePage while the summary loads", () => {
    afterEach(() => vi.unstubAllGlobals());

    // Computador e celular estão os dois no DOM; o CSS escolhe qual aparece.
    beforeEach(() => {
        vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
        render(<HomePage />, { wrapper: BuscaProvider });
    });

    const anunciaCarregando = (lugar: HTMLElement) => {
        const carregando = within(lugar).getAllByRole("status");
        for (const status of carregando) expect(status).toHaveTextContent("Carregando");
    };

    // Estas seções não têm nome de região: são achadas pelo título que a pessoa lê.
    const secaoDoTitulo = (titulo: string | RegExp) => screen.getByRole("heading", { name: titulo }).closest("section") as HTMLElement;

    it("should show the loading status in each section of the computer instead of dashes", () => {
        expect(screen.queryByText("—")).toBeNull();
        for (const name of ["Saldo do mês", "Entradas do mês", "Saídas do mês", "Em relação ao mês anterior"]) {
            anunciaCarregando(screen.getByRole("region", { name }));
        }
        // A receber, A pagar e Saldo previsto aparecem no computador e na fileira do celular.
        for (const name of ["A receber", "A pagar", "Saldo previsto"]) {
            const blocos = screen.getAllByRole("region", { name });
            expect(blocos).toHaveLength(2);
            blocos.forEach(anunciaCarregando);
        }
        anunciaCarregando(secaoDoTitulo("Próximos vencimentos"));
        anunciaCarregando(secaoDoTitulo("Últimos 6 meses"));
    });

    it("should show the loading status in each section of the phone instead of dashes", () => {
        expect(screen.queryByText("—")).toBeNull();
        const topo = screen.getByRole("link", { name: "Configurações" }).closest("header") as HTMLElement;
        expect(within(topo).getByText("Saldo do mês")).toBeInTheDocument();
        anunciaCarregando(topo);
        anunciaCarregando(screen.getByRole("region", { name: "Entrou e saiu no mês" }));
        // No celular o título leva junto o link para a agenda ou para a lista.
        anunciaCarregando(secaoDoTitulo(/^Próximos vencimentos\s*ver agenda$/));
        anunciaCarregando(secaoDoTitulo(/^Últimas atividades\s*ver todas$/));
    });
});
