import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppToaster } from "@/components/AppToaster";
import { BuscaProvider } from "@/components/busca-global/BuscaProvider";
import type { CalendarioResposta, ContaCalendario } from "@/lib/types/calendario.types";
import { definirTelaLarga } from "../../../vitest.setup";
import { porDia } from "./calendarioUtils";
import CalendarioPage from "./page";
import type { useCalendario } from "./useCalendario";
import type { usePendentesPainel } from "./usePendentesPainel";

type Calendario = ReturnType<typeof useCalendario>;
type Pendentes = ReturnType<typeof usePendentesPainel>;

// Cada teste escolhe: hooks falsos (o que a tela mostra) ou os reais com o fetch simulado (a baixa).
const falsos = vi.hoisted(() => ({ calendario: null as unknown, pendentes: null as unknown }));

vi.mock("./useCalendario", async (original) => {
    const real = await original<typeof import("./useCalendario")>();
    return { useCalendario: () => (falsos.calendario as Calendario | null) ?? real.useCalendario() };
});

vi.mock("./usePendentesPainel", async (original) => {
    const real = await original<typeof import("./usePendentesPainel")>();
    return {
        usePendentesPainel: (hoje: string, versao: number) =>
            (falsos.pendentes as Pendentes | null) ?? real.usePendentesPainel(hoje, versao),
    };
});

vi.mock("@/lib/hooks/useLancamento", () => ({
    useLancamento: () => ({ abrirNovo: vi.fn(), abrirEdicao: vi.fn(), versao: 0 }),
}));

vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({
        user: { id: 1, nome: "Larissa", email: "dev@mabi.local" },
        isAuthenticated: true,
        isLoading: false,
    }),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

const hoje = "2026-12-15";
const totalZero = { valor: 0, quantidade: 0 };

const aluguel: ContaCalendario = {
    id: 7, tipo: "despesa", descricao: "Aluguel do galpão", categoria: "Contas fixas", valor: 4200,
    data: hoje, observacoes: "",
};

const dados: CalendarioResposta = {
    contas: [aluguel],
    atrasadas: [],
    totais: {
        vencidas: { valor: 189.9, quantidade: 1 },
        proximas7Dias: { valor: 12800, quantidade: 4 },
        despesasDoMes: { valor: 23719.9, quantidade: 9 },
        aReceberNoMes: { valor: 16040, quantidade: 5, atrasadas: 2 },
    },
};

function calendarioFalso(dados: Partial<Calendario> = {}): Calendario {
    const base = {
        hoje, visao: "mes", setVisao: vi.fn(), referencia: hoje, selecionarDia: vi.fn(), mover: vi.fn(),
        irParaHoje: vi.fn(), textoPeriodo: "Dezembro 2026", aba: "dia", setAba: vi.fn(), versaoDados: 0,
        estado: "pronto", dados: null, contasPorDia: new Map(), contasDoDia: [], tentarDeNovo: vi.fn(),
        contaAberta: null, abrirConta: vi.fn(), paraBaixar: null, pedirBaixa: vi.fn(),
        baixar: vi.fn(), editar: vi.fn(), novo: vi.fn(),
    } satisfies Calendario;
    return { ...base, ...dados };
}

const pendentesFalso: Pendentes = {
    filtro: "todas", setFiltro: vi.fn(), pagina: 1, itens: [], total: 0,
    anterior: vi.fn(), proxima: vi.fn(), estado: "pronto",
};

function renderizar() {
    return render(
        <BuscaProvider>
            <CalendarioPage />
            <AppToaster />
        </BuscaProvider>,
    );
}

beforeEach(() => {
    definirTelaLarga(true);
    falsos.calendario = null;
    falsos.pendentes = pendentesFalso;
});

afterEach(() => {
    for (const aviso of toast.getToasts()) toast.dismiss(aviso.id);
    vi.useRealTimers();
    vi.unstubAllGlobals();
});

describe("CalendarioPage", () => {
    it("should show the header and move between periods", async () => {
        const calendario = calendarioFalso({ dados, contasPorDia: porDia(dados.contas) });
        falsos.calendario = calendario;
        renderizar();

        expect(screen.getByRole("heading", { level: 1, name: "Calendário" })).toBeInTheDocument();
        expect(screen.getByText("Dezembro 2026")).toBeInTheDocument();
        for (const visao of ["Mês", "Semana", "Dia", "Lista"]) {
            expect(screen.getByRole("button", { name: visao })).toBeInTheDocument();
        }
        expect(screen.getByRole("button", { name: "Mês" })).toHaveAttribute("aria-pressed", "true");

        await userEvent.click(screen.getByRole("button", { name: "Período anterior" }));
        expect(calendario.mover).toHaveBeenCalledWith(-1);
        await userEvent.click(screen.getByRole("button", { name: "Próximo período" }));
        expect(calendario.mover).toHaveBeenCalledWith(1);
        await userEvent.click(screen.getByRole("button", { name: "Hoje" }));
        expect(calendario.irParaHoje).toHaveBeenCalled();
        await userEvent.click(screen.getByRole("button", { name: "Semana" }));
        expect(calendario.setVisao).toHaveBeenCalledWith("semana");
    });

    it("should show the four blocks with the texts of the mockup", () => {
        falsos.calendario = calendarioFalso({ dados, contasPorDia: porDia(dados.contas) });
        renderizar();

        const blocos = within(screen.getByRole("region", { name: "Totais" }));
        for (const texto of [
            "Despesas vencidas", "Requer atenção imediata", "R$ 189,90",
            "Próximas (7 dias)", "4 despesas", "R$ 12.800,00",
            "Total de despesas do mês", "Pendentes do mês atual", "R$ 23.719,90",
            "A receber no mês", "5 receitas pendentes · 2 atrasadas", "R$ 16.040,00",
        ]) {
            expect(blocos.getByText(texto)).toBeInTheDocument();
        }
    });

    it("should show the loading dots in the blocks and in the calendar", () => {
        falsos.calendario = calendarioFalso({ estado: "carregando" });
        renderizar();

        expect(within(screen.getByRole("region", { name: "Totais" })).getAllByRole("status")).toHaveLength(4);
        expect(within(screen.getByRole("region", { name: "Contas no calendário" })).getByRole("status")).toBeInTheDocument();
    });

    it("should show the error and try again", async () => {
        const calendario = calendarioFalso({ estado: "erro" });
        falsos.calendario = calendario;
        renderizar();

        const area = within(screen.getByRole("region", { name: "Contas no calendário" }));
        expect(area.getByText("Não foi possível carregar")).toBeInTheDocument();
        await userEvent.click(area.getByRole("button", { name: "Tentar de novo" }));
        expect(calendario.tentarDeNovo).toHaveBeenCalled();
    });

    it("should open the account view and go from it to the settlement", async () => {
        const calendario = calendarioFalso({ dados, contasPorDia: porDia(dados.contas), contaAberta: aluguel });
        falsos.calendario = calendario;
        renderizar();

        const caixa = within(screen.getByRole("dialog", { name: "Aluguel do galpão" }));
        await userEvent.click(caixa.getByRole("button", { name: "Paguei" }));

        expect(calendario.abrirConta).toHaveBeenCalledWith(null);
        expect(calendario.pedirBaixa).toHaveBeenCalledWith(aluguel);
    });
});

describe("CalendarioPage › baixa e Desfazer (Foco 4)", () => {
    let pendente: boolean;
    let patches: { url: string; corpo: unknown }[];

    function respostaCalendario(): CalendarioResposta {
        const contas = pendente ? [aluguel] : [];
        const mes = pendente ? { valor: 4200, quantidade: 1 } : totalZero;
        return {
            contas,
            atrasadas: [],
            totais: { vencidas: totalZero, proximas7Dias: mes, despesasDoMes: mes, aReceberNoMes: { ...totalZero, atrasadas: 0 } },
        };
    }

    beforeEach(() => {
        vi.useFakeTimers({ toFake: ["Date"] });
        vi.setSystemTime(new Date(2026, 11, 15, 10, 0));
        falsos.pendentes = null;
        pendente = true;
        patches = [];
        vi.stubGlobal("fetch", vi.fn(async (url: string, init?: RequestInit) => {
            if (init?.method === "PATCH") {
                const corpo = JSON.parse(String(init.body));
                patches.push({ url, corpo });
                pendente = corpo.status === "pendente";
                return { ok: true, json: async () => ({ data: {} }) };
            }
            if (url.startsWith("/api/calendario")) return { ok: true, json: async () => ({ data: respostaCalendario() }) };
            return { ok: true, json: async () => ({ data: [], meta: { page: 1, pageSize: 5, total: 0 }, dias: {} }) };
        }));
    });

    it("should settle the account, take it off the calendar and bring it back on undo", async () => {
        renderizar();
        const totalDoMes = () => screen.getByText("Total de despesas do mês").parentElement!;
        const painel = () => within(screen.getByRole("tabpanel"));

        await waitFor(() => expect(totalDoMes()).toHaveTextContent("R$ 4.200,00"));
        await userEvent.click(painel().getByRole("button", { name: "Paguei" }));
        await userEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Sim, paguei" }));

        await waitFor(() => expect(painel().getByText("Nada pendente neste dia.")).toBeInTheDocument());
        expect(patches[0]).toEqual({ url: "/api/despesaApi/7", corpo: { status: "pago", data: hoje } });
        expect(totalDoMes()).toHaveTextContent("R$ 0,00");

        await userEvent.click(await screen.findByRole("button", { name: "Desfazer" }));

        await waitFor(() => expect(painel().getByText("Aluguel do galpão")).toBeInTheDocument());
        expect(patches[1]).toEqual({ url: "/api/despesaApi/7", corpo: { status: "pendente", data: hoje } });
        expect(totalDoMes()).toHaveTextContent("R$ 4.200,00");
    });
});
