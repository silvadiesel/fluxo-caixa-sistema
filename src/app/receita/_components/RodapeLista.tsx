import { Button } from "@/components/ui/button";
import type { TotalQtd } from "@/lib/types/receitaLista.types";
import { moeda, plural } from "@/lib/utils/resumoUtils";

type RodapeListaProps = {
    encontradas: TotalQtd;
    pagina: number;
    totalPaginas: number;
    onPaginaChange(pagina: number): void;
};

const botaoPagina = "cursor-pointer rounded-full px-3.5 text-[12.5px] font-extrabold";

export function RodapeLista({ encontradas, pagina, totalPaginas, onPaginaChange }: RodapeListaProps) {
    return (
        <footer className="flex flex-wrap items-center gap-x-3 gap-y-2 px-1.5 pb-2 text-[13px] font-semibold text-muted-foreground">
            <p>
                {plural(encontradas.quantidade, "receita encontrada", "receitas encontradas")} · {moeda(encontradas.valor)}
            </p>
            <p>Página {pagina} de {totalPaginas}</p>
            <nav aria-label="Paginação das receitas" className="ml-auto flex gap-2">
                <Button type="button" variant="secondary" size="sm" disabled={pagina <= 1}
                    onClick={() => onPaginaChange(pagina - 1)} className={botaoPagina}>
                    Anterior
                </Button>
                <Button type="button" variant="secondary" size="sm" disabled={pagina >= totalPaginas}
                    onClick={() => onPaginaChange(pagina + 1)} className={botaoPagina}>
                    Próxima
                </Button>
            </nav>
        </footer>
    );
}
