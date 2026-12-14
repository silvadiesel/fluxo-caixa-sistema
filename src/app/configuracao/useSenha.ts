import { useState } from "react";
import { useAuth } from "@/lib/hooks/useAuth";
import { avisoErro, avisoOk } from "@/lib/utils/avisos";

type Valores = { senhaAtual: string; novaSenha: string; confirmarSenha: string };
type Campo = keyof Valores;
type Erros = Partial<Record<Campo, string>>;

const VAZIOS: Valores = { senhaAtual: "", novaSenha: "", confirmarSenha: "" };
const CAMPOS: Campo[] = ["senhaAtual", "novaSenha", "confirmarSenha"];

function validar(v: Valores): Erros {
    const erros: Erros = {};
    for (const campo of CAMPOS) if (!v[campo]) erros[campo] = "Preencha este campo";
    if (!erros.confirmarSenha && !erros.novaSenha && v.novaSenha !== v.confirmarSenha) {
        erros.confirmarSenha = "As senhas não são iguais";
    } else if (!erros.novaSenha && v.novaSenha.length < 8) {
        erros.novaSenha = "Use pelo menos 8 caracteres";
    }
    return erros;
}

export function useSenha() {
    const { user } = useAuth();
    const [valores, setValores] = useState<Valores>(VAZIOS);
    const [erros, setErros] = useState<Erros>({});
    const [enviando, setEnviando] = useState(false);

    function mudar(campo: Campo, valor: string) {
        setValores((atual) => ({ ...atual, [campo]: valor }));
        setErros((atual) => {
            const resto = { ...atual };
            delete resto[campo];
            return resto;
        });
    }

    async function enviar() {
        const invalidos = validar(valores);
        if (Object.keys(invalidos).length > 0) {
            setErros(invalidos);
            return;
        }
        setEnviando(true);
        try {
            const resposta = await fetch("/api/configuracaoApi", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId: user?.id, ...valores }),
            });
            if (resposta.ok) {
                avisoOk("Senha alterada");
                setValores(VAZIOS);
                setErros({});
                return;
            }
            const { error } = await resposta.json().catch(() => ({ error: undefined }));
            if (resposta.status === 429) avisoErro("Muitas tentativas", { descricao: error ?? "Tente de novo em alguns minutos." });
            else if (resposta.status === 401 && error) setErros({ senhaAtual: error });
            else if (resposta.status === 400 && error) setErros({ novaSenha: error });
            else avisoErro("Não deu para salvar");
        } catch {
            avisoErro("Não deu para salvar");
        } finally {
            setEnviando(false);
        }
    }

    return { valores, mudar, erros, enviando, enviar };
}
