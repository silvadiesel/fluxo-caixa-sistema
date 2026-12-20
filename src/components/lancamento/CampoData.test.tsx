import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CampoData } from "./CampoData";

describe("CampoData", () => {
    it("should not offer days after the limit", async () => {
        const onChange = vi.fn();
        render(<CampoData rotulo="Data" value="2026-12-19" ate="2026-12-19" onChange={onChange} />);

        await userEvent.click(screen.getByRole("button", { name: "Data" }));
        expect(screen.getByRole("button", { name: /20 de dezembro/ })).toBeDisabled();
        expect(screen.getByRole("button", { name: /18 de dezembro/ })).toBeEnabled();
    });
});
