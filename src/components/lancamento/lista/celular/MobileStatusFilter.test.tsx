import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { ResumoLancamentos } from "@/lib/types/lancamentoLista.types";
import { MobileStatusFilter } from "./MobileStatusFilter";

function montar({ contagem, ...props }: { contagem?: ResumoLancamentos["contagem"]; categoria?: string; atrasadas?: boolean } = {}) {
    const acoes = { onStatusChange: vi.fn(), onRemoverCategoria: vi.fn(), onRemoverAtrasadas: vi.fn() };
    render(<MobileStatusFilter status="pendente" categoria="todas" atrasadas={false} rotuloFiltroAtraso="Atrasadas ✕"
        statusOpcoes={[
            { valor: "todos", rotulo: "Todos", quantidade: contagem?.todos },
            { valor: "pendente", rotulo: "Pendente", quantidade: contagem?.pendente },
            { valor: "pago", rotulo: "Recebido", quantidade: contagem?.pago },
            { valor: "cancelado", rotulo: "Cancelado" },
        ]}
        {...props} {...acoes} />);
    return { ...acoes, user: userEvent.setup() };
}

describe("MobileStatusFilter", () => {
    it("should show each status with its count, mark the current one and change it", async () => {
        const { onStatusChange, user } = montar({ contagem: { todos: 23, pago: 18, pendente: 5 } });

        expect(screen.getByRole("button", { name: "Pendente 5", pressed: true })).toBeVisible();
        expect(screen.getByRole("button", { name: "Todos 23", pressed: false })).toBeVisible();
        expect(screen.getByRole("button", { name: "Cancelado" })).toBeVisible();

        await user.click(screen.getByRole("button", { name: "Recebido 18" }));
        expect(onStatusChange).toHaveBeenCalledWith("pago");
    });

    it("should show only the names while the counts are loading", () => {
        montar();

        for (const name of ["Todos", "Pendente", "Recebido", "Cancelado"]) {
            expect(screen.getByRole("button", { name })).toBeVisible();
        }
    });

    it("should remove the category and the overdue filters", async () => {
        const { onRemoverCategoria, onRemoverAtrasadas, user } = montar({ categoria: "Peças", atrasadas: true });

        await user.click(screen.getByRole("button", { name: "Peças ✕" }));
        expect(onRemoverCategoria).toHaveBeenCalledOnce();
        await user.click(screen.getByRole("button", { name: "Atrasadas ✕" }));
        expect(onRemoverAtrasadas).toHaveBeenCalledOnce();
    });
});
