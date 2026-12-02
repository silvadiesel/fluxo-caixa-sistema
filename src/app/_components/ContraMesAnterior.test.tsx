import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ContraMesAnterior } from "./ContraMesAnterior";

describe("ContraMesAnterior", () => {
    it("mantém o R$ colado ao valor do saldo com espaço não separável", () => {
        render(
            <ContraMesAnterior
                mesAnteriorNome="novembro"
                variacaoEntradas={12}
                variacaoSaidas={-3}
                diferencaSaldo={2574.5}
                erro={false}
            />,
        );

        // O normalizador padrão troca o espaço não separável por espaço comum; aqui o texto vai cru.
        expect(screen.getByText("▲ R$ 2.575", { normalizer: (s) => s })).toBeInTheDocument();
    });
});
