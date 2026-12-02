export type IconeTela = "inicio" | "receita" | "despesa" | "lancamentos" | "relatorio" | "calendario" | "configuracao";

export interface Tela {
    href: string;
    nome: string;
    icone: IconeTela;
    /** Rotas em que a tela conta como atual; sem isso, só `href`. */
    rotas?: string[];
}

/** As cinco telas da navegação principal, na ordem da barra lateral. */
export const TELAS: Tela[] = [
    { href: "/", nome: "Início", icone: "inicio" },
    { href: "/receita", nome: "Receitas", icone: "receita" },
    { href: "/despesa", nome: "Despesas", icone: "despesa" },
    { href: "/relatorio", nome: "Relatórios", icone: "relatorio" },
    { href: "/calendario", nome: "Calendário", icone: "calendario" },
];

export const CONFIGURACOES: Tela = { href: "/configuracao", nome: "Configurações", icone: "configuracao" };

/** As telas do celular, na ordem da ilha; Lançamentos abre Despesas até a tela própria existir. */
export const TELAS_CELULAR: Tela[] = [
    { href: "/", nome: "Início", icone: "inicio" },
    { href: "/despesa", nome: "Lançamentos", icone: "lancamentos", rotas: ["/despesa", "/receita"] },
    { href: "/calendario", nome: "Agenda", icone: "calendario" },
    { href: "/relatorio", nome: "Relatórios", icone: "relatorio" },
    CONFIGURACOES,
];

/** A tela de `rotas` está aberta em `pathname`, incluindo subrotas; "/" só casa com a raiz. */
export function estaEm(pathname: string, rotas: string | string[]): boolean {
    return (Array.isArray(rotas) ? rotas : [rotas]).some((rota) =>
        rota === "/" ? pathname === "/" : pathname === rota || pathname.startsWith(`${rota}/`),
    );
}
