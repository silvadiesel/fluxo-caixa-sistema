import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LoadingDots } from "./LoadingDots";

describe("LoadingDots", () => {
    it("should announce the loading state to screen readers", () => {
        render(<LoadingDots />);
        expect(screen.getByRole("status")).toHaveTextContent("Carregando");
    });
});
