import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GradeEsqueleto } from "./GradeEsqueleto";

describe("GradeEsqueleto", () => {
    it("should announce the month that is still loading once", () => {
        render(<GradeEsqueleto classeCelula="h-20" />);

        expect(screen.getAllByRole("status")).toHaveLength(1);
        expect(screen.getByRole("status")).toHaveTextContent("Carregando");
    });
});
