import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import { avisoCarregando, avisoErro, avisoOk } from "@/lib/utils/avisos";
import { AvisosToaster } from "./AvisosToaster";

afterEach(() => {
    cleanup();
    for (const aviso of toast.getToasts()) toast.dismiss(aviso.id);
    vi.useRealTimers();
});

describe("AvisosToaster", () => {
    it("should show a success message as a status", async () => {
        render(<AvisosToaster />);

        avisoOk("Receita adicionada");

        expect(await screen.findByRole("status")).toHaveTextContent("Receita adicionada");
        expect(screen.getByRole("img", { name: "Sucesso" })).toBeInTheDocument();
    });

    it("should let the user undo an action", async () => {
        render(<AvisosToaster />);
        const onClick = vi.fn();
        avisoOk("Serviço marcada como recebida", { acao: { rotulo: "Desfazer", onClick } });

        fireEvent.click(await screen.findByRole("button", { name: "Desfazer" }));

        expect(onClick).toHaveBeenCalledOnce();
        await waitFor(() => expect(screen.queryByText("Serviço marcada como recebida")).not.toBeInTheDocument());
    });

    it("should show the error details and let the user close the notice", async () => {
        render(<AvisosToaster />);

        avisoErro("Não deu para salvar a receita", { descricao: "Nada foi salvo. Tente de novo." });

        expect(await screen.findByText("Não deu para salvar a receita")).toBeInTheDocument();
        expect(screen.getByText("Nada foi salvo. Tente de novo.")).toBeInTheDocument();
        expect(screen.getByRole("img", { name: "Erro" })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "Fechar" }));
        await waitFor(() => expect(screen.queryByText("Não deu para salvar a receita")).not.toBeInTheDocument());
    });

    it("should dismiss the success after four seconds and keep the error visible", async () => {
        vi.useFakeTimers();
        render(<AvisosToaster />);

        await act(async () => {
            avisoOk("Receita adicionada");
            avisoErro("Não deu para salvar a receita");
            await vi.advanceTimersByTimeAsync(20);
        });

        await act(() => vi.advanceTimersByTimeAsync(3999));
        expect(screen.getByText("Receita adicionada")).toBeInTheDocument();

        await act(() => vi.advanceTimersByTimeAsync(1));
        await act(() => vi.advanceTimersByTimeAsync(200));
        expect(screen.queryByText("Receita adicionada")).not.toBeInTheDocument();

        await act(() => vi.advanceTimersByTimeAsync(6000));
        expect(screen.getByText("Não deu para salvar a receita")).toBeInTheDocument();
    });

    it("should replace a loading message with its result", async () => {
        render(<AvisosToaster />);

        const id = avisoCarregando("Salvando parcelas…");
        expect(await screen.findByText("Salvando parcelas…")).toBeInTheDocument();
        expect(screen.getByRole("img", { name: "Carregando" })).toBeInTheDocument();

        avisoOk("4 parcelas adicionadas", { id });

        expect(await screen.findByText("4 parcelas adicionadas")).toBeInTheDocument();
        expect(screen.queryByText("Salvando parcelas…")).not.toBeInTheDocument();
    });
});
