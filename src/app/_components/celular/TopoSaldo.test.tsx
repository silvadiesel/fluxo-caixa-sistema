import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";
import { TopoSaldo } from "./TopoSaldo";

function Topo(props: Partial<ComponentProps<typeof TopoSaldo>>) {
    return (
        <TopoSaldo
            nome="Larissa Silva"
            mesNome="dezembro"
            mesAnteriorNome="novembro"
            saldoMes={22574.5}
            diferencaSaldo={6310}
            erro={false}
            carregando={false}
            {...props}
        />
    );
}

describe("TopoSaldo", () => {
    it("mostra o nome, o mês, o saldo e a comparação com o mês anterior", () => {
        render(<Topo />);

        expect(screen.getByRole("heading", { name: "Olá, Larissa Silva" })).toBeInTheDocument();
        expect(screen.getByText("Seu caixa em dezembro")).toBeInTheDocument();
        expect(screen.getByText("Saldo do mês")).toBeInTheDocument();
        expect(screen.getByText("R$ 22.574,50")).toBeInTheDocument();
        expect(screen.getByText("▲ R$ 6.310 a mais que em novembro")).toBeInTheDocument();
    });

    it("com saldo igual ao do mês anterior, diz que ficou igual", () => {
        render(<Topo diferencaSaldo={0} />);

        expect(screen.getByText("Igual a novembro")).toBeInTheDocument();
    });

    it("sem a comparação, o topo mostra só o saldo", () => {
        render(<Topo diferencaSaldo={null} />);

        expect(screen.getByText("R$ 22.574,50")).toBeInTheDocument();
        expect(screen.queryByText(/novembro/)).not.toBeInTheDocument();
    });

    it("enquanto carrega, o saldo dá lugar ao esqueleto", () => {
        render(<Topo saldoMes={null} diferencaSaldo={null} carregando />);

        expect(screen.getByRole("status")).toHaveTextContent("Carregando");
        expect(screen.queryByText("—")).not.toBeInTheDocument();
    });

    it("se o resumo falha, mostra traço e avisa que não foi possível carregar", () => {
        render(<Topo saldoMes={null} diferencaSaldo={null} erro />);

        expect(screen.getByText("—")).toBeInTheDocument();
        expect(screen.getByText("Não foi possível carregar")).toBeInTheDocument();
    });

    it("o círculo com as iniciais adianta os dados de Configurações no hover e no foco", async () => {
        const user = userEvent.setup();
        const prefetch = vi.fn();
        const adiantar = vi.fn(() => ({ onPointerEnter: prefetch, onFocus: prefetch }));
        render(<Topo adiantar={adiantar} />);

        expect(adiantar).toHaveBeenCalledWith("/configuracao");
        const circulo = screen.getByRole("link", { name: "Configurações" });

        await user.hover(circulo);
        expect(prefetch).toHaveBeenCalledOnce();

        await user.unhover(circulo);
        await user.tab();
        expect(circulo).toHaveFocus();
        expect(prefetch).toHaveBeenCalledTimes(2);
    });

    it("sem adiantar, o círculo com as iniciais continua levando para Configurações", async () => {
        const user = userEvent.setup();
        render(<Topo />);

        const circulo = screen.getByRole("link", { name: "Configurações" });
        expect(circulo).toHaveAttribute("href", "/configuracao");
        expect(circulo).toHaveTextContent("LS");
        await user.hover(circulo);
        await user.tab();
        expect(circulo).toHaveFocus();
    });
});
