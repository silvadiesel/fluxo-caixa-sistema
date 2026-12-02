export type IconeTela = "inicio" | "receita" | "despesa" | "relatorio" | "calendario" | "configuracao";

export interface Tela {
    href: string;
    nome: string;
    icone: IconeTela;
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
