import { useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export type Secao = "despesa" | "receita" | "seguranca";

const SECOES: Secao[] = ["despesa", "receita", "seguranca"];

/** A seção aberta mora na URL (`?secao=`), para o voltar do aparelho funcionar. */
export function useConfiguracao() {
    const router = useRouter();
    const pathname = usePathname();
    const parametro = useSearchParams().get("secao");
    const secao = SECOES.find((s) => s === parametro) ?? null;
    // Só dá para usar o histórico se a seção foi aberta por aqui; num link direto, back sairia do app.
    const abertaAqui = useRef(false);

    return {
        secao,
        abrir: (s: Secao) => {
            abertaAqui.current = true;
            router.push(`${pathname}?secao=${s}`);
        },
        voltar: () => {
            if (abertaAqui.current) {
                abertaAqui.current = false;
                router.back();
            } else {
                router.replace(pathname);
            }
        },
    };
}
