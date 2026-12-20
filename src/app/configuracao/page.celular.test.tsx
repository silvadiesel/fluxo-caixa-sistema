import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Categoria } from "@/lib/hooks/useCategorias";
import { ContextoBusca } from "@/lib/hooks/useBusca";
import ConfiguracaoPage from "./page";
import type { useCategoriasConfig } from "./useCategoriasConfig";
import type { useConfiguracao } from "./useConfiguracao";
import type { useSenha } from "./useSenha";

type CategoriasConfig = ReturnType<typeof useCategoriasConfig>;

const h = vi.hoisted(() => ({
    despesa: null as unknown as CategoriasConfig,
    receita: null as unknown as CategoriasConfig,
    senha: null as unknown as ReturnType<typeof useSenha>,
    configuracao: null as unknown as ReturnType<typeof useConfiguracao>,
    logout: vi.fn(),
    push: vi.fn(),
    abrirBusca: vi.fn(),
}));

vi.mock("./useCategoriasConfig", () => ({
    useCategoriasConfig: (natureza: "despesa" | "receita") => (natureza === "despesa" ? h.despesa : h.receita),
}));
vi.mock("./useSenha", () => ({ useSenha: () => h.senha }));
const inv = vi.hoisted(() => ({ ativo: false, definirAtivo: vi.fn(async () => true) }));
vi.mock("@/lib/hooks/useInvestimentos", () => ({
    useInvestimentos: () => ({ ativo: inv.ativo, investimentos: [], carregando: false, erro: false, definirAtivo: inv.definirAtivo }),
}));
vi.mock("./useConfiguracao", () => ({ useConfiguracao: () => h.configuracao }));
vi.mock("@/lib/hooks/useTelaLarga", () => ({ useTelaLarga: () => false, useTelaMedida: () => true }));
vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({
        isAuthenticated: true,
        isLoading: false,
        user: { id: 1, nome: "Larissa Silva", email: "larissa@oficina.com.br" },
        logout: h.logout,
    }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: h.push }) }));

const cat = (id: number, nome: string, extra: Partial<Categoria> = {}): Categoria => ({
    id,
    usuarioId: 1,
    natureza: "despesa",
    nome,
    ativo: true,
    dreGrupo: "DESPESA_OPERACIONAL",
    emUso: 0,
    ...extra,
});

const fornecedores = cat(1, "Fornecedores", { dreGrupo: "CUSTO_PRODUTO_SERVICO", emUso: 86 });
const marketing = cat(2, "Marketing", { ativo: false });
const servicos = cat(10, "Serviços", { natureza: "receita", dreGrupo: "RECEITA_BRUTA", emUso: 212 });

function categoriasConfig(visiveis: Categoria[], todas: number): CategoriasConfig {
    return {
        carregando: false,
        erroAoCarregar: false,
        tentarDeNovo: vi.fn(),
        busca: "",
        setBusca: vi.fn(),
        filtro: "todas",
        setFiltro: vi.fn(),
        contagens: { todas, ativas: todas - 2, inativas: 2 },
        visiveis,
        criar: vi.fn(async () => ({ ok: true })),
        renomear: vi.fn(async () => ({ ok: true })),
        atualizar: vi.fn(async () => ({ ok: true })),
        mudarParte: vi.fn(async () => {}),
        alternarAtiva: vi.fn(async () => {}),
        excluir: vi.fn(async () => true),
        processandoId: null,
    };
}

function montarTela(secao: "despesa" | "receita" | "seguranca" | null = null) {
    h.despesa = categoriasConfig([fornecedores, marketing], 14);
    h.receita = categoriasConfig([servicos], 6);
    h.senha = {
        valores: { senhaAtual: "", novaSenha: "", confirmarSenha: "" },
        mudar: vi.fn(),
        erros: {},
        enviando: false,
        enviar: vi.fn(async () => {}),
    };
    h.configuracao = { secao, abrir: vi.fn(), voltar: vi.fn() };
}

function renderizar() {
    return render(<ContextoBusca.Provider value={{ abrir: h.abrirBusca }}><ConfiguracaoPage /></ContextoBusca.Provider>);
}

beforeEach(() => vi.clearAllMocks());

describe("ConfiguracaoPage no celular", () => {
    it("should list the three sections with icon, name and count, and the person card with name and email", async () => {
        montarTela();
        renderizar();

        expect(screen.getByRole("heading", { level: 1, name: "Configurações" })).toBeVisible();
        expect(screen.getByText("LS")).toBeVisible();
        expect(screen.getByText("Larissa Silva")).toBeVisible();
        expect(screen.getByText("larissa@oficina.com.br")).toBeVisible();

        const secoes = within(screen.getByRole("list", { name: "Seções das configurações" }));
        expect(secoes.getAllByRole("button").map((b) => b.textContent)).toEqual([
            "Categorias de despesa14",
            "Categorias de receita6",
            "Segurança",
        ]);
        expect(screen.queryByText("Grupos do relatório")).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Nova categoria" })).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: "Buscar em tudo" }));
        expect(h.abrirBusca).toHaveBeenCalled();
        expect(screen.getByRole("link", { name: "Voltar para a tela inicial" })).toHaveAttribute("href", "/");
    });

    it("should turn investments on from the list, without opening another screen", async () => {
        montarTela();
        renderizar();

        const interruptor = screen.getByRole("switch", { name: "Investimentos" });
        expect(interruptor).not.toBeChecked();
        expect(screen.getByText("Acompanhar investimentos e dinheiro guardado")).toBeVisible();
        await userEvent.click(interruptor);
        expect(inv.definirAtivo).toHaveBeenCalledWith(true);
        expect(h.configuracao.abrir).not.toHaveBeenCalled();
    });

    it("should open a section and go back to the list", async () => {
        montarTela();
        const { unmount } = renderizar();
        await userEvent.click(screen.getByRole("button", { name: /Categorias de receita/ }));
        expect(h.configuracao.abrir).toHaveBeenCalledWith("receita");
        unmount();

        montarTela("receita");
        const receita = renderizar();
        expect(screen.getByRole("heading", { level: 1, name: "Categorias de receita" })).toBeVisible();
        expect(screen.getByText("Receita bruta · 212 lançamentos")).toBeVisible();
        expect(screen.getByRole("button", { name: "Nova categoria" })).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "Voltar" }));
        expect(h.configuracao.voltar).toHaveBeenCalled();
        receita.unmount();

        montarTela("seguranca");
        renderizar();
        expect(screen.getByRole("heading", { level: 1, name: "Segurança" })).toBeVisible();
        expect(screen.getByLabelText("Senha atual")).toBeVisible();
        expect(screen.getByText("A nova senha deve ter pelo menos 8 caracteres.")).toBeVisible();
        expect(screen.queryByRole("button", { name: "Nova categoria" })).not.toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Alterar senha" }));
        expect(h.senha.enviar).toHaveBeenCalled();
    });

    it("should toggle a category straight from the switch and announce it", async () => {
        montarTela("despesa");
        renderizar();

        expect(screen.getByText("Fornecedores")).toHaveAttribute("title", "Fornecedores");
        expect(screen.getByText("Antes do Lucro Bruto · 86 lançamentos")).toHaveAttribute("title", "Antes do Lucro Bruto · 86 lançamentos");
        expect(screen.getByText("Antes do Resultado Operacional · sem uso")).toBeVisible();
        expect(screen.getByRole("switch", { name: "Ativa: Fornecedores" })).toBeChecked();

        // O aviso "«Marketing» ativada" sai do alternarAtiva (testado em useCategoriasConfig.test.ts).
        await userEvent.click(screen.getByRole("switch", { name: "Ativa: Marketing" }));
        expect(h.despesa.alternarAtiva).toHaveBeenCalledWith(marketing);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("should open the edit sheet when the row is tapped, with the part pills", async () => {
        montarTela("despesa");
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: /^Fornecedores/ }));
        const folha = within(screen.getByRole("dialog", { name: "Editar categoria" }));
        expect(folha.getByRole("textbox", { name: "Nome" })).toHaveValue("Fornecedores");
        const partes = within(folha.getByRole("radiogroup", { name: "Onde aparece no relatório" }));
        expect(partes.getAllByRole("radio")).toHaveLength(4);
        expect(partes.getByRole("radio", { name: "Antes do Lucro Bruto" })).toBeChecked();
        expect(folha.getByRole("switch", { name: "Ativa" })).toBeChecked();
        expect(folha.getByText("Em uso")).toBeVisible();
        expect(folha.getByText("86 lançamentos")).toBeVisible();

        await userEvent.click(partes.getByRole("radio", { name: "Antes do Lucro" }));
        await userEvent.type(folha.getByRole("textbox", { name: "Nome" }), " Bosch");
        await userEvent.click(folha.getByRole("button", { name: "Salvar" }));

        expect(h.despesa.atualizar).toHaveBeenCalledWith(fornecedores, { nome: "Fornecedores Bosch", dreGrupo: "DESPESA_FINANCEIRA" });
        expect(screen.queryByRole("dialog", { name: "Editar categoria" })).not.toBeInTheDocument();
    });

    it("should keep the edit sheet open with the name error when saving fails", async () => {
        montarTela("despesa");
        vi.mocked(h.despesa.atualizar).mockResolvedValue({ ok: false, erroNome: "Já existe uma categoria com esse nome" });
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: /^Marketing/ }));
        const folha = within(screen.getByRole("dialog", { name: "Editar categoria" }));
        await userEvent.click(folha.getByRole("switch", { name: "Ativa" }));
        await userEvent.click(folha.getByRole("button", { name: "Salvar" }));

        expect(h.despesa.atualizar).toHaveBeenCalledWith(marketing, { ativo: true });
        expect(folha.getByRole("textbox", { name: "Nome" })).toHaveAccessibleDescription("Já existe uma categoria com esse nome");
        expect(folha.getByRole("button", { name: "Salvar" })).toBeEnabled();
    });

    it("should show the revenue note instead of the pills when editing a revenue category", async () => {
        montarTela("receita");
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: /^Serviços/ }));
        const folha = within(screen.getByRole("dialog", { name: "Editar categoria" }));
        expect(folha.queryByRole("radiogroup")).not.toBeInTheDocument();
        expect(folha.getByText("Categorias de receita entram sempre em Receita bruta.")).toBeVisible();
    });

    it("should offer Desativar and no Excluir from the trash when the category is in use", async () => {
        montarTela("despesa");
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: /^Fornecedores/ }));
        await userEvent.click(screen.getByRole("button", { name: "Excluir categoria" }));
        const folha = within(screen.getByRole("dialog", { name: "Excluir categoria?" }));
        expect(folha.getByText("Esta ação é permanente e não pode ser desfeita.")).toBeVisible();
        expect(folha.getByText("Categoria de despesa · Antes do Lucro Bruto")).toBeVisible();
        expect(folha.getByText("86 lançamentos")).toBeVisible();
        expect(folha.queryByRole("button", { name: /Excluir/ })).not.toBeInTheDocument();

        await userEvent.click(folha.getByRole("button", { name: "Desativar" }));
        expect(h.despesa.alternarAtiva).toHaveBeenCalledWith(fornecedores);
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("should delete a category without use from the trash", async () => {
        montarTela("despesa");
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: /^Marketing/ }));
        await userEvent.click(screen.getByRole("button", { name: "Excluir categoria" }));
        const folha = within(screen.getByRole("dialog", { name: "Excluir categoria?" }));
        expect(folha.getByText("Nenhum lançamento usa esta categoria.")).toBeVisible();
        expect(folha.queryByRole("button", { name: "Desativar" })).not.toBeInTheDocument();

        await userEvent.click(folha.getByRole("button", { name: "Excluir" }));
        expect(h.despesa.excluir).toHaveBeenCalledWith(marketing);
    });

    it("should add a category from the fixed button and keep the sheet open when it fails", async () => {
        montarTela("despesa");
        vi.mocked(h.despesa.criar).mockResolvedValueOnce({ ok: false, erroNome: "Informe o nome" });
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Nova categoria" }));
        const folha = within(screen.getByRole("dialog", { name: "Nova categoria" }));
        expect(folha.getByRole("button", { name: "Despesa" })).toHaveAttribute("aria-pressed", "true");
        expect(within(folha.getByRole("radiogroup", { name: "Onde aparece no relatório" }))
            .getByRole("radio", { name: "Antes do Resultado Operacional" })).toBeChecked();
        await userEvent.click(folha.getByRole("button", { name: "Adicionar categoria" }));
        expect(folha.getByRole("textbox", { name: "Nome *" })).toHaveAccessibleDescription("Informe o nome");

        await userEvent.type(folha.getByRole("textbox", { name: "Nome *" }), "Pix");
        await userEvent.click(folha.getByRole("button", { name: "Adicionar categoria" }));
        expect(h.despesa.criar).toHaveBeenLastCalledWith({ natureza: "despesa", nome: "Pix", dreGrupo: "DESPESA_OPERACIONAL" });
        expect(screen.queryByRole("dialog", { name: "Nova categoria" })).not.toBeInTheDocument();
    });

    it("should confirm and log out from \"Sair da conta\"", async () => {
        montarTela();
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Sair da conta" }));
        const folha = within(screen.getByRole("dialog", { name: "Sair da conta?" }));
        expect(folha.getByText("Você vai precisar entrar de novo com seu email e senha.")).toBeVisible();
        expect(folha.getByText("Larissa Silva")).toBeVisible();

        await userEvent.click(folha.getByRole("button", { name: "Cancelar" }));
        expect(h.logout).not.toHaveBeenCalled();
        expect(screen.queryByRole("dialog", { name: "Sair da conta?" })).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: "Sair da conta" }));
        await userEvent.click(within(screen.getByRole("dialog", { name: "Sair da conta?" })).getByRole("button", { name: "Sair" }));
        expect(h.logout).toHaveBeenCalled();
        expect(h.push).toHaveBeenCalledWith("/login");
    });
});
