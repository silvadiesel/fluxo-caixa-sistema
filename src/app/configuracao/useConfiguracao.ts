import { useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export type Secao = "despesa" | "receita" | "seguranca" | "investimentos";

const SECOES: Secao[] = ["despesa", "receita", "seguranca", "investimentos"];

/** A seção aberta mora na URL (`?secao=`), para o voltar do aparelho funcionar. */
export function useConfiguracao() {
    const router = useRouter();
    const pathname = usePathname();
    const parametro = useSearchParams().get("secao");
    const secao = SECOES.find((s) => s === parametro) ?? null;
    // Só dá para usar o histórico se a seção na tela foi aberta por aqui; num link direto, back sairia do app.
    // Guarda qual seção: depois do voltar do navegador, a seção na URL pode ser a do link direto.
    const abertaAqui = useRef<Secao | null>(null);

    return {
        secao,
        abrir: (s: Secao) => {
            abertaAqui.current = s;
            router.push(`${pathname}?secao=${s}`);
        },
        voltar: () => {
            if (secao !== null && abertaAqui.current === secao) {
                abertaAqui.current = null;
                router.back();
            } else {
                router.replace(pathname);
            }
        },
    };
}
