import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SeisMeses } from "./SeisMeses";

const meses = [
    { mes: "2026-07", entradas: 70000, saidas: 52000 },
    { mes: "2026-08", entradas: 68000, saidas: 71000.5 },
    { mes: "2026-09", entradas: 80000, saidas: 60000 },
    { mes: "2026-10", entradas: 75000, saidas: 58000 },
    { mes: "2026-11", entradas: 75000, saidas: 60000 },
    { mes: "2026-12", entradas: 84320, saidas: 61745.5 },
];

describe("SeisMeses", () => {
    it("cada mês diz entradas, saídas e saldo", () => {
        render(<SeisMeses meses={meses} erro={false} carregando={false} />);

        expect(screen.getAllByRole("img")).toHaveLength(6);
        expect(
            screen.getByRole("img", {
                name: /^dezembro: entradas R\$\s84\.320,00, saídas R\$\s61\.745,50, saldo R\$\s22\.574,50$/,
            }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole("img", {
                name: /^agosto: entradas R\$\s68\.000,00, saídas R\$\s71\.000,50, saldo −R\$\s3\.000,50$/,
            }),
        ).toBeInTheDocument();
    });

    it("mostra a abreviação de cada mês embaixo das barras", () => {
        render(<SeisMeses meses={meses} erro={false} carregando={false} />);

        for (const abreviacao of ["jul", "ago", "set", "out", "nov", "dez"]) {
            expect(screen.getByText(abreviacao)).toBeInTheDocument();
        }
    });

    it("anuncia o carregamento e troca pelo gráfico quando os meses chegam", () => {
        const { rerender } = render(<SeisMeses meses={undefined} erro={false} carregando />);

        expect(screen.getByRole("status")).toHaveTextContent("Carregando");
        expect(screen.queryByRole("img")).toBeNull();

        rerender(<SeisMeses meses={meses} erro={false} carregando={false} />);

        expect(screen.queryByRole("status")).toBeNull();
        expect(screen.getAllByRole("img")).toHaveLength(6);
    });

    it("se o resumo falha, avisa que não foi possível carregar", () => {
        render(<SeisMeses meses={undefined} erro carregando={false} />);

        expect(screen.getByText("Não foi possível carregar")).toBeInTheDocument();
        expect(screen.queryByRole("status")).toBeNull();
        expect(screen.queryByRole("img")).toBeNull();
    });
});
