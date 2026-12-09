import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ContraMesAnterior } from "./ContraMesAnterior";

describe("ContraMesAnterior", () => {
    it("mantém o R$ colado ao valor do saldo com espaço não separável", () => {
        render(
            <ContraMesAnterior
                variacaoEntradas={12}
                variacaoSaidas={-3}
                diferencaSaldo={2574.5}
                erro={false}
                carregando={false}
            />,
        );

        expect(screen.getByRole("region", { name: "Em relação ao mês anterior" })).toBeInTheDocument();
        // O normalizador padrão troca o espaço não separável por espaço comum; aqui o texto vai cru.
        expect(screen.getByText("▲ R$ 2.575", { normalizer: (s) => s })).toBeInTheDocument();
    });

    it("should show the loading dots in place of the badges while loading", () => {
        render(
            <ContraMesAnterior variacaoEntradas={null} variacaoSaidas={null}
                diferencaSaldo={null} erro={false} carregando />,
        );

        expect(screen.getAllByRole("status")).toHaveLength(3);
        expect(screen.queryByText("—")).toBeNull();
    });
});
