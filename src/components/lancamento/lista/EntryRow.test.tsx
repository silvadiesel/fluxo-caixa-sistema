import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EntryRow } from "./EntryRow";

describe("EntryRow", () => {
    it("should render the supplied icon, title, badges, note, status, amount and actions", async () => {
        const onPagar = vi.fn();
        render(
            <EntryRow
                icone={<span role="img" aria-label="Saída">↘</span>}
                iconeClassName="bg-coral"
                titulo="Revisão"
                tituloCompleto="Revisão (2/3)"
                selos={<><span>parcela 2/3</span><span>Serviços</span></>}
                observacao="  Troca de óleo  "
                status={<span>Vencida · nov</span>}
                valor="− R$ 300,00"
                acoes={<button type="button" onClick={onPagar}>Paguei</button>}
            />,
        );

        expect(screen.getByRole("img", { name: "Saída" })).toBeVisible();
        expect(screen.getByTitle("Revisão (2/3)")).toHaveTextContent("Revisão");
        expect(screen.getByText("parcela 2/3")).toBeVisible();
        expect(screen.getByText("Serviços")).toBeVisible();
        expect(screen.getByText("Observação: Troca de óleo")).toBeVisible();
        expect(screen.getByTitle("Troca de óleo")).toHaveAttribute("title", "  Troca de óleo  ");
        expect(screen.getByText("Vencida · nov")).toBeVisible();
        expect(screen.getByText("− R$ 300,00")).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "Paguei" }));
        expect(onPagar).toHaveBeenCalledOnce();
    });
});
