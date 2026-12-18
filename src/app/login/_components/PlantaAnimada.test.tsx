import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PlantaAnimada } from "./PlantaAnimada";

describe("PlantaAnimada", () => {
    it("should be decorative, hidden from screen readers", () => {
        render(<PlantaAnimada />);
        expect(screen.getByTestId("planta")).toHaveAttribute("aria-hidden", "true");
    });

    it("should give each plant its own paper filter, so two plants on the page do not share one", () => {
        render(
            <>
                <PlantaAnimada />
                <PlantaAnimada />
            </>,
        );
        const filtros = [...document.querySelectorAll("filter")].map((f) => f.id);
        const usados = [...document.querySelectorAll("g[filter]")].map((g) => g.getAttribute("filter"));

        expect(new Set(filtros).size).toBe(2);
        expect(usados).toEqual(filtros.map((id) => `url(#${id})`));
    });
});
