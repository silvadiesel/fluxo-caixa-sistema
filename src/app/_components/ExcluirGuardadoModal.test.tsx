import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Investimento } from "@/lib/types/investimento.types";
import { ExcluirInvestimentoModal, ExcluirValorModal } from "./ExcluirGuardadoModal";

const cdb: Investimento = {
    id: 2, nome: "CDB Inter", tipo: "renda_fixa",
    valores: [{ id: 5, valor: 12500, data: "2026-12-10" }, { id: 4, valor: 11387.9, data: "2026-11-08" }],
};

describe("ExcluirInvestimentoModal", () => {
    it("should say the values go along and what the total becomes, then delete", async () => {
        const onExcluir = vi.fn(async () => true);
        const onFechar = vi.fn();
        render(<ExcluirInvestimentoModal larga exclusao={{ investimento: cdb, atual: cdb.valores[0], quantidade: 2, totalDepois: 3240 }}
            onFechar={onFechar} onExcluir={onExcluir} />);

        expect(screen.getByRole("dialog", { name: "Excluir investimento?" })).toBeVisible();
        expect(screen.getByText("Renda fixa · atualizado 10/12/2026")).toBeVisible();
        expect(screen.getByText(/Os 2 valores anotados dele também são apagados\. O total guardado passa a ser R\$ 3\.240,00\./)).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "Excluir" }));
        expect(onExcluir).toHaveBeenCalled();
        expect(onFechar).toHaveBeenCalled();
    });
});

describe("ExcluirValorModal", () => {
    it("should say which value takes over when the latest is deleted, on the phone", async () => {
        const onExcluir = vi.fn(async () => true);
        render(<ExcluirValorModal larga={false} exclusao={{ investimento: cdb, valor: cdb.valores[0], passaA: cdb.valores[1] }}
            onFechar={vi.fn()} onExcluir={onExcluir} />);

        expect(screen.getByText("valor anotado em 10/12/2026")).toBeVisible();
        expect(screen.getByText("É o valor mais recente: este investimento volta a mostrar R$ 11.387,90, de 08/11/2026.")).toBeVisible();
        await userEvent.click(screen.getByRole("button", { name: "Excluir" }));
        expect(onExcluir).toHaveBeenCalled();
    });

    it("should not mention a takeover for an older value", () => {
        render(<ExcluirValorModal larga exclusao={{ investimento: cdb, valor: cdb.valores[1], passaA: null }} onFechar={vi.fn()} onExcluir={vi.fn()} />);
        expect(screen.queryByText(/volta a mostrar/)).not.toBeInTheDocument();
    });
});
