import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { CategoryTrend } from "./CategoryTrend";

it.each([
    [118, 100, "▲ 18%"],
    [97, 100, "▼ 3%"],
    [100.4, 100, "igual"],
    [50, 0, "—"],
])("should show the category trend for %s against %s as %s", (valor, anterior, texto) => {
    render(<CategoryTrend valor={valor} anterior={anterior} />);
    expect(screen.getByText(texto)).toBeVisible();
});
