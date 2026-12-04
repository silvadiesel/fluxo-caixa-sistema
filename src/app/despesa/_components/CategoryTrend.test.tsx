import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import type { VariacaoCategoria } from "@/lib/utils/listaLancamentos";
import { CategoryTrend } from "./CategoryTrend";

it.each<[VariacaoCategoria | null, string]>([
    [{ direcao: "sobe", percentual: 18 }, "▲ 18%"],
    [{ direcao: "cai", percentual: 3 }, "▼ 3%"],
    [{ direcao: "igual", percentual: 0 }, "igual"],
    [null, "—"],
])("should show the category trend %o as %s", (variacao, texto) => {
    render(<CategoryTrend variacao={variacao} />);
    expect(screen.getByText(texto)).toBeVisible();
});
