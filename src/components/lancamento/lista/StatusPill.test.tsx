import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { StatusPill } from "./StatusPill";

it("should show the status text it receives", () => {
    render(<StatusPill className="bg-coral">Vencida · out</StatusPill>);
    expect(screen.getByText("Vencida · out")).toBeVisible();
});
