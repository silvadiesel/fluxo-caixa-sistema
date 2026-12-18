import { describe, expect, it } from "vitest";
import type { Categoria } from "@/lib/hooks/useCategorias";
import { decidirExclusao, detalheDaCategoria, usoDaCategoria } from "./textosCategoria";

const cat = (extra: Partial<Categoria> = {}): Categoria => ({
    id: 1, usuarioId: 1, natureza: "despesa", nome: "Fornecedores", ativo: true,
    dreGrupo: "CUSTO_PRODUTO_SERVICO", emUso: 0, ...extra,
});

describe("textosCategoria", () => {
    it("should describe the usage in the singular and the plural", () => {
        expect(usoDaCategoria(0)).toBe("sem uso");
        expect(usoDaCategoria(undefined)).toBe("sem uso");
        expect(usoDaCategoria(1)).toBe("1 lançamento");
        expect(usoDaCategoria(86)).toBe("86 lançamentos");
    });

    it("should describe the category with its type and report part", () => {
        expect(detalheDaCategoria("despesa", cat())).toBe("Categoria de despesa · Antes do Lucro Bruto");
        expect(detalheDaCategoria("receita", cat({ natureza: "receita", dreGrupo: "RECEITA_BRUTA" })))
            .toBe("Categoria de receita · Receita bruta");
    });

    it("should allow deleting only a category without use", () => {
        expect(decidirExclusao("despesa", cat())).toMatchObject({
            acao: "excluir",
            nota: { destaque: undefined, resto: "Nenhum lançamento usa esta categoria." },
        });
    });

    it("should offer to deactivate an active category in use and nothing when it is already inactive", () => {
        expect(decidirExclusao("despesa", cat({ emUso: 86 }))).toMatchObject({
            acao: "desativar",
            detalhe: "Categoria de despesa · Antes do Lucro Bruto",
            nota: {
                destaque: "86 lançamentos",
                resto: " usam esta categoria, por isso ela não pode ser excluída. Se a ideia é parar de usar, desative.",
            },
        });
        expect(decidirExclusao("despesa", cat({ emUso: 1, ativo: false }))).toMatchObject({
            acao: null,
            nota: { destaque: "1 lançamento", resto: expect.stringMatching(/^ usa esta categoria/) },
        });
    });
});
