import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MobileTotalCard } from "./MobileTotalCard";

const dados = { total: 84320, pago: 71920, pendente: 12400, quantidade: 23, media: 3666.09 };
const opcoes = {
    rotulos: { pago: "Recebido", pendente: "A receber" },
    classesBarra: { pago: "bg-lima-forte", pendente: "bg-lima" },
};

describe("MobileTotalCard", () => {
    it("should show the period total split into received and to receive", () => {
        render(<MobileTotalCard titulo="Entradas do período" dados={dados} erro={false} {...opcoes} />);
        const total = within(screen.getByRole("region", { name: "Entradas do período" }));

        expect(total.getByText("R$ 84.320,00")).toBeVisible();
        expect(total.getByText("Recebido R$ 71.920,00")).toBeVisible();
        expect(total.getByText("A receber R$ 12.400,00")).toBeVisible();
    });

    it("should show loading dots while the total has not arrived", () => {
        render(<MobileTotalCard titulo="Entradas do mês" erro={false} {...opcoes} />);
        const total = within(screen.getByRole("region", { name: "Entradas do mês" }));

        expect(total.getByRole("status")).toHaveTextContent("Carregando");
        expect(total.queryByText(/^Recebido/)).not.toBeInTheDocument();
    });
});
