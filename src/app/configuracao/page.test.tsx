import { act, render, screen, within } from "@testing-library/react";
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
vi.mock("@/lib/hooks/useTelaLarga", () => ({ useTelaLarga: () => true, useTelaMedida: () => true }));
vi.mock("@/lib/hooks/useAuth", () => ({
    useAuth: () => ({ isAuthenticated: true, isLoading: false }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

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

const textoInteiro = (texto: string) => (_: string, elemento: Element | null) => elemento?.textContent === texto;

const fornecedores = cat(1, "Fornecedores", { dreGrupo: "CUSTO_PRODUTO_SERVICO", emUso: 86 });
const marketing = cat(2, "Marketing", { ativo: false });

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
    h.receita = categoriasConfig([cat(10, "Serviços", { natureza: "receita", dreGrupo: "RECEITA_BRUTA", emUso: 212 })], 6);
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
    render(<ContextoBusca.Provider value={{ abrir: vi.fn() }}><ConfiguracaoPage /></ContextoBusca.Provider>);
}

beforeEach(() => vi.clearAllMocks());

describe("ConfiguracaoPage", () => {
    it("should list the sections in the inner menu with the category counts", async () => {
        montarTela();
        renderizar();

        expect(screen.getByRole("heading", { level: 1, name: "Configurações" })).toBeVisible();
        const menu = within(screen.getByRole("navigation", { name: "Seções das configurações" }));
        expect(menu.getByText("Categorias")).toBeVisible();
        expect(menu.getByText("Conta")).toBeVisible();
        expect(menu.getByRole("button", { name: "Despesas 14" })).toHaveAttribute("aria-current", "page");
        expect(menu.getByRole("button", { name: "Receitas 6" })).not.toHaveAttribute("aria-current");
        expect(menu.getByRole("button", { name: "Segurança" })).toBeVisible();
        expect(screen.queryByText("Grupos do relatório")).not.toBeInTheDocument();
        expect(screen.getByRole("heading", { level: 2, name: "Categorias de Despesas" })).toBeVisible();

        await userEvent.click(menu.getByRole("button", { name: "Receitas 6" }));
        expect(h.configuracao.abrir).toHaveBeenCalledWith("receita");
    });

    it("should show name, report part, usage (\"sem uso\" or \"86 lançamentos\") and the active switch per row", async () => {
        montarTela();
        renderizar();

        const linha = within(screen.getByRole("row", { name: /Fornecedores/ }));
        expect(linha.getByText("Fornecedores")).toHaveAttribute("title", "Fornecedores");
        expect(linha.getByRole("combobox", { name: "Onde aparece no relatório: Fornecedores" })).toHaveTextContent("Antes do Lucro Bruto");
        expect(linha.getByText("86 lançamentos")).toBeVisible();
        expect(linha.getByRole("switch", { name: "Ativa: Fornecedores" })).toBeChecked();

        const inativa = within(screen.getByRole("row", { name: /Marketing/ }));
        expect(inativa.getByText("sem uso")).toBeVisible();
        expect(inativa.getByRole("switch", { name: "Ativa: Marketing" })).not.toBeChecked();

        await userEvent.click(inativa.getByRole("switch", { name: "Ativa: Marketing" }));
        expect(h.despesa.alternarAtiva).toHaveBeenCalledWith(marketing);
    });

    it("should show the fixed revenue part in the revenue table", () => {
        montarTela("receita");
        renderizar();

        const linha = within(screen.getByRole("row", { name: /Serviços/ }));
        expect(linha.getByText("Receita bruta")).toBeVisible();
        expect(linha.queryByRole("combobox")).not.toBeInTheDocument();
        expect(linha.getByText("212 lançamentos")).toBeVisible();
    });

    it("should rename inline: Enter saves and Escape cancels", async () => {
        montarTela();
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Editar Fornecedores" }));
        const campo = screen.getByRole("textbox", { name: "Nome da categoria" });
        expect(campo).toHaveValue("Fornecedores");
        await userEvent.clear(campo);
        await userEvent.type(campo, "Fornecedores Bosch{Enter}");
        expect(h.despesa.renomear).toHaveBeenCalledWith(fornecedores, "Fornecedores Bosch");
        expect(screen.queryByRole("textbox", { name: "Nome da categoria" })).not.toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: "Editar Marketing" }));
        await userEvent.type(screen.getByRole("textbox", { name: "Nome da categoria" }), " novo{Escape}");
        expect(screen.queryByRole("textbox", { name: "Nome da categoria" })).not.toBeInTheDocument();
        expect(h.despesa.renomear).toHaveBeenCalledTimes(1);
    });

    it("should close the inline edit without saving when the name did not change", async () => {
        montarTela();
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Editar Fornecedores" }));
        await userEvent.type(screen.getByRole("textbox", { name: "Nome da categoria" }), " {Enter}");
        expect(screen.queryByRole("textbox", { name: "Nome da categoria" })).not.toBeInTheDocument();
        expect(h.despesa.renomear).not.toHaveBeenCalled();
    });

    it("should keep the field open with the error when the name is taken", async () => {
        montarTela();
        vi.mocked(h.despesa.renomear).mockResolvedValue({ ok: false, erroNome: "Já existe uma categoria com esse nome" });
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Editar Fornecedores" }));
        await userEvent.type(screen.getByRole("textbox", { name: "Nome da categoria" }), " Bosch");
        await userEvent.click(screen.getByRole("button", { name: "Salvar" }));

        expect(screen.getByRole("textbox", { name: "Nome da categoria" })).toHaveAccessibleDescription("Já existe uma categoria com esse nome");
    });

    it("should keep the edit of another category when an earlier rename fails", async () => {
        montarTela();
        let falhar: (r: { ok: boolean; erroNome?: string }) => void = () => {};
        vi.mocked(h.despesa.renomear).mockReturnValue(new Promise((r) => { falhar = r; }));
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Editar Fornecedores" }));
        await userEvent.type(screen.getByRole("textbox", { name: "Nome da categoria" }), " Bosch{Enter}");
        await userEvent.click(screen.getByRole("button", { name: "Editar Marketing" }));
        await userEvent.type(screen.getByRole("textbox", { name: "Nome da categoria" }), " digital");
        await act(async () => falhar({ ok: false, erroNome: "Já existe uma categoria com esse nome" }));

        const campo = within(screen.getByRole("row", { name: /Marketing/ })).getByRole("textbox", { name: "Nome da categoria" });
        expect(campo).toHaveValue("Marketing digital");
        expect(campo).not.toHaveAccessibleDescription();
    });

    it("should open the new category modal with the section type and the default part", async () => {
        montarTela();
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Nova categoria" }));
        const modal = within(screen.getByRole("dialog", { name: "Nova categoria" }));
        expect(modal.getByRole("button", { name: "Despesa" })).toHaveAttribute("aria-pressed", "true");
        expect(modal.getByRole("button", { name: "Receita" })).toHaveAttribute("aria-pressed", "false");
        const partes = within(modal.getByRole("radiogroup", { name: "Onde aparece no relatório" }));
        expect(partes.getAllByRole("radio")).toHaveLength(4);
        expect(partes.getByRole("radio", { name: /Antes do Resultado Operacional/ })).toBeChecked();
        expect(partes.getByRole("radio", { name: /junto com o custo dos serviços/ })).not.toBeChecked();
        expect(modal.getByText("Define em que parte do DRE os lançamentos desta categoria entram. Dá para mudar depois.")).toBeVisible();

        await userEvent.click(partes.getByRole("radio", { name: /Antes do Lucro Bruto/ }));
        await userEvent.type(modal.getByRole("textbox", { name: "Nome *" }), "Pix");
        await userEvent.click(modal.getByRole("button", { name: "Adicionar categoria" }));

        expect(h.despesa.criar).toHaveBeenCalledWith({ natureza: "despesa", nome: "Pix", dreGrupo: "CUSTO_PRODUTO_SERVICO" });
        expect(screen.queryByRole("dialog", { name: "Nova categoria" })).not.toBeInTheDocument();
    });

    it("should hide the part choice and show the revenue note when the type is Receita", async () => {
        montarTela("receita");
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Nova categoria" }));
        const modal = within(screen.getByRole("dialog", { name: "Nova categoria" }));
        expect(modal.getByRole("button", { name: "Receita" })).toHaveAttribute("aria-pressed", "true");
        expect(modal.queryByRole("radiogroup")).not.toBeInTheDocument();
        expect(modal.getByText("Categorias de receita entram sempre em Receita bruta.")).toBeVisible();

        await userEvent.click(modal.getByRole("button", { name: "Despesa" }));
        expect(modal.getByRole("radiogroup", { name: "Onde aparece no relatório" })).toBeVisible();
        await userEvent.click(modal.getByRole("button", { name: "Receita" }));
        await userEvent.type(modal.getByRole("textbox", { name: "Nome *" }), "Retífica");
        await userEvent.click(modal.getByRole("button", { name: "Adicionar categoria" }));

        expect(h.receita.criar).toHaveBeenCalledWith({ natureza: "receita", nome: "Retífica" });
    });

    it("should keep the new category modal open with the typed name when saving fails", async () => {
        montarTela();
        vi.mocked(h.despesa.criar).mockResolvedValue({ ok: false });
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Nova categoria" }));
        const modal = within(screen.getByRole("dialog", { name: "Nova categoria" }));
        await userEvent.type(modal.getByRole("textbox", { name: "Nome *" }), "Pix");
        await userEvent.click(modal.getByRole("button", { name: "Adicionar categoria" }));

        expect(h.despesa.criar).toHaveBeenCalled();
        expect(screen.getByRole("dialog", { name: "Nova categoria" })).toBeVisible();
        expect(modal.getByRole("textbox", { name: "Nome *" })).toHaveValue("Pix");
        expect(modal.getByRole("button", { name: "Adicionar categoria" })).toBeEnabled();
    });

    it("should keep the inline field open with the typed name when renaming fails", async () => {
        montarTela();
        vi.mocked(h.despesa.renomear).mockResolvedValue({ ok: false });
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Editar Marketing" }));
        await userEvent.type(screen.getByRole("textbox", { name: "Nome da categoria" }), " digital{Enter}");

        expect(screen.getByRole("textbox", { name: "Nome da categoria" })).toHaveValue("Marketing digital");
    });

    it("should show the name error in the new category modal and keep it open", async () => {
        montarTela();
        vi.mocked(h.despesa.criar).mockResolvedValue({ ok: false, erroNome: "Informe o nome" });
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Nova categoria" }));
        const modal = within(screen.getByRole("dialog", { name: "Nova categoria" }));
        await userEvent.click(modal.getByRole("button", { name: "Adicionar categoria" }));

        expect(modal.getByRole("textbox", { name: "Nome *" })).toHaveAccessibleDescription("Informe o nome");
    });

    it("should offer Desativar and no Excluir when the category is in use", async () => {
        montarTela();
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Excluir Fornecedores" }));
        const modal = within(screen.getByRole("dialog", { name: "Excluir categoria?" }));
        expect(modal.getByText("Esta ação é permanente e não pode ser desfeita.")).toBeVisible();
        expect(modal.getByText("Categoria de despesa · Antes do Lucro Bruto")).toBeVisible();
        expect(modal.getByText(textoInteiro("86 lançamentos usam esta categoria, por isso ela não pode ser excluída. Se a ideia é parar de usar, desative."))).toBeVisible();
        expect(modal.getByText("86 lançamentos")).toBeVisible();
        expect(modal.queryByRole("button", { name: /^Excluir$/ })).not.toBeInTheDocument();

        await userEvent.click(modal.getByRole("button", { name: "Desativar" }));
        expect(h.despesa.alternarAtiva).toHaveBeenCalledWith(fornecedores);
        expect(screen.queryByRole("dialog", { name: "Excluir categoria?" })).not.toBeInTheDocument();
    });

    it("should leave only Cancelar when the category in use is already inactive", async () => {
        montarTela();
        const inativaEmUso = cat(3, "Combustível", { ativo: false, emUso: 15 });
        h.despesa = { ...h.despesa, visiveis: [inativaEmUso] };
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Excluir Combustível" }));
        const modal = within(screen.getByRole("dialog", { name: "Excluir categoria?" }));
        expect(modal.getByText("15 lançamentos")).toBeVisible();
        expect(modal.getAllByRole("button").map((b) => b.getAttribute("aria-label") ?? b.textContent)).toEqual(["Fechar", "Cancelar"]);
    });

    it("should delete a category without use", async () => {
        montarTela();
        renderizar();

        await userEvent.click(screen.getByRole("button", { name: "Excluir Marketing" }));
        const modal = within(screen.getByRole("dialog", { name: "Excluir categoria?" }));
        expect(modal.getByText("Categoria de despesa · Antes do Resultado Operacional")).toBeVisible();
        expect(modal.getByText("Nenhum lançamento usa esta categoria.")).toBeVisible();
        expect(modal.queryByRole("button", { name: "Desativar" })).not.toBeInTheDocument();

        await userEvent.click(modal.getByRole("button", { name: "Excluir" }));
        expect(h.despesa.excluir).toHaveBeenCalledWith(marketing);
    });

    it("should show \"Nenhuma categoria encontrada.\" when the search finds nothing", async () => {
        montarTela();
        h.despesa = { ...h.despesa, busca: "xyz", visiveis: [] };
        renderizar();

        expect(screen.getByText("Nenhuma categoria encontrada.")).toBeVisible();
        const busca = screen.getByRole("searchbox", { name: "Buscar categoria" });
        expect(busca).toHaveValue("xyz");
        await userEvent.type(busca, "w");
        expect(h.despesa.setBusca).toHaveBeenCalledWith("xyzw");

        await userEvent.click(within(screen.getByRole("group", { name: "Filtro" })).getByRole("button", { name: "Inativas 2" }));
        expect(h.despesa.setFiltro).toHaveBeenCalledWith("inativas");
    });

    it("should show the password errors under each field", async () => {
        montarTela("seguranca");
        h.senha = {
            ...h.senha,
            erros: { senhaAtual: "Senha atual incorreta", novaSenha: "Use pelo menos 8 caracteres", confirmarSenha: "As senhas não são iguais" },
        };
        renderizar();

        expect(screen.getByRole("heading", { level: 2, name: "Segurança" })).toBeVisible();
        expect(screen.getByLabelText("Senha atual")).toHaveAccessibleDescription("Senha atual incorreta");
        expect(screen.getByLabelText("Nova senha")).toHaveAccessibleDescription("Use pelo menos 8 caracteres");
        expect(screen.getByLabelText("Confirmar nova senha")).toHaveAccessibleDescription("As senhas não são iguais");
        expect(screen.getByText("A nova senha deve ter pelo menos 8 caracteres.")).toBeVisible();

        await userEvent.type(screen.getByLabelText("Senha atual"), "a");
        expect(h.senha.mudar).toHaveBeenCalledWith("senhaAtual", "a");
        await userEvent.click(screen.getByRole("button", { name: "Alterar senha" }));
        expect(h.senha.enviar).toHaveBeenCalled();
    });
});
