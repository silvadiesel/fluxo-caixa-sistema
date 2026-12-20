import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SecaoInvestimentos } from "./SecaoInvestimentos";

const NOME = "Acompanhar investimentos e dinheiro guardado";

describe("SecaoInvestimentos", () => {
    it("should turn the area on from the switch", async () => {
        const onMudar = vi.fn();
        render(<SecaoInvestimentos ativo={false} quantidade={0} onMudar={onMudar} />);

        await userEvent.click(screen.getByRole("switch", { name: NOME }));
        expect(onMudar).toHaveBeenCalledWith(true);
    });

    it("should turn the area off from the switch", async () => {
        const onMudar = vi.fn();
        render(<SecaoInvestimentos ativo quantidade={4} onMudar={onMudar} />);

        expect(screen.getByRole("switch", { name: NOME })).toBeChecked();
        await userEvent.click(screen.getByRole("switch", { name: NOME }));
        expect(onMudar).toHaveBeenCalledWith(false);
    });

    it("should say the investments are kept when the area is off and there is data", () => {
        render(<SecaoInvestimentos ativo={false} quantidade={4} onMudar={vi.fn()} />);

        expect(screen.getByText(/4 investimentos/)).toBeInTheDocument();
        expect(screen.getByText(/continuam salvos/)).toBeInTheDocument();
    });

    it("should not warn about kept data when there is none", () => {
        render(<SecaoInvestimentos ativo={false} quantidade={0} onMudar={vi.fn()} />);

        expect(screen.queryByText(/continuam salvos/)).not.toBeInTheDocument();
    });
});
