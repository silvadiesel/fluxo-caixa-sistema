import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Esqueleto, EsqueletoForma, EsqueletoLinhas } from "./Esqueleto";

describe("Esqueleto", () => {
    it("should announce a value that is still loading", () => {
        render(<Esqueleto />);

        expect(screen.getByRole("status")).toHaveTextContent("Carregando");
    });

    it("should announce a loading list once, whatever the number of lines", () => {
        render(<EsqueletoLinhas linhas={4} />);

        expect(screen.getAllByRole("status")).toHaveLength(1);
        expect(screen.getByRole("status")).toHaveTextContent("Carregando");
    });

    it("should not announce a loose shape, which belongs to a status around it", () => {
        render(<EsqueletoForma />);

        expect(screen.queryByRole("status")).not.toBeInTheDocument();
        expect(screen.queryByText("Carregando")).not.toBeInTheDocument();
    });
});
