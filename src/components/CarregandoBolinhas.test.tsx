import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { CarregandoBolinhas } from "./CarregandoBolinhas";

it("should announce the loading without any phrase on screen", () => {
    render(<CarregandoBolinhas />);

    expect(screen.getByRole("status")).toHaveTextContent(/^Carregando$/);
});
