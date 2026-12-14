import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Selo } from "./Selo";

describe("Selo", () => {
    // O tom só muda a cor: o que a pessoa lê é o texto.
    it("mostra o texto", () => {
        render(<Selo texto="2 vencidas" tom="ruim" />);

        expect(screen.getByText("2 vencidas")).toBeInTheDocument();
    });
});
