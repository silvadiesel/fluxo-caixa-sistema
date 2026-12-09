import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/hooks/useAuth";
import { avisoErro, avisoOk, fecharAviso } from "@/lib/utils/avisos";

type ModoLogin = "entrar" | "criar";
export type CampoLogin = "nome" | "email" | "senha" | "confirmarSenha";
type Valores = Record<CampoLogin, string>;
type Erros = Partial<Record<CampoLogin, string>>;

const VAZIOS: Valores = { nome: "", email: "", senha: "", confirmarSenha: "" };
const OBRIGATORIOS: Record<ModoLogin, CampoLogin[]> = {
    entrar: ["email", "senha"],
    criar: ["nome", "email", "senha", "confirmarSenha"],
};

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Para entrar basta o @: o formulário antigo aceitava domínio sem ponto (ana@localhost) e a conta pode existir.
const EMAIL_COM_ARROBA = /^[^\s@]+@[^\s@]+$/;

function validar(modo: ModoLogin, v: Valores): Erros {
    const erros: Erros = {};
    for (const campo of OBRIGATORIOS[modo]) if (!v[campo]) erros[campo] = "Preencha este campo";
    if (v.email && !(modo === "criar" ? EMAIL_VALIDO : EMAIL_COM_ARROBA).test(v.email)) erros.email = "Informe um email válido.";
    if (modo === "criar") {
        if (v.senha && v.senha.length < 8) erros.senha = "A senha deve ter pelo menos 8 caracteres.";
        if (v.senha && v.confirmarSenha && v.senha !== v.confirmarSenha) {
            erros.confirmarSenha = "As senhas não são iguais.";
        }
    }
    return erros;
}

export function useLogin() {
    const router = useRouter();
    const { login, isAuthenticated } = useAuth();
    const [modo, setModo] = useState<ModoLogin>("entrar");
    const [valores, setValores] = useState<Valores>(VAZIOS);
    const [erros, setErros] = useState<Erros>({});
    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [enviando, setEnviando] = useState(false);
    // O state só atualiza no próximo render; o ref barra o segundo envio disparado antes dele.
    const emEnvio = useRef(false);
    const avisoFalha = useRef<string | number | null>(null);

    useEffect(() => {
        if (isAuthenticated) router.push("/");
    }, [isAuthenticated, router]);

    function trocarModo() {
        if (emEnvio.current) return;
        setModo((atual) => (atual === "entrar" ? "criar" : "entrar"));
        setErros({});
    }

    function mudar(campo: CampoLogin, valor: string) {
        setValores((atual) => ({ ...atual, [campo]: valor }));
        setErros((atual) => {
            const resto = { ...atual };
            delete resto[campo];
            return resto;
        });
    }

    async function enviar() {
        if (emEnvio.current) return;
        // O aviso de erro só fecha no ✕: cada tentativa fecha o da anterior, mesmo quando para num erro de campo.
        if (avisoFalha.current !== null) fecharAviso(avisoFalha.current);
        avisoFalha.current = null;
        const invalidos = validar(modo, valores);
        if (Object.keys(invalidos).length > 0) {
            setErros(invalidos);
            return;
        }
        emEnvio.current = true;
        setErros({});
        setEnviando(true);
        const entrando = modo === "entrar";
        // Depois de entrar o botão segue ocupado até a rota / carregar, para um segundo clique não mandar outro POST.
        let liberar = true;
        try {
            const resposta = await fetch(entrando ? "/api/auth/login" : "/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(
                    entrando
                        ? { email: valores.email, senha: valores.senha }
                        : { nome: valores.nome, email: valores.email, senha: valores.senha },
                ),
            });
            if (resposta.ok) {
                if (entrando) {
                    const data = await resposta.json();
                    login(data.user);
                    liberar = false;
                    router.push("/");
                } else {
                    avisoOk("Conta criada", { descricao: "Entre com seu email e senha" });
                    setValores(VAZIOS);
                    setMostrarSenha(false);
                    setModo("entrar");
                }
                return;
            }
            if (resposta.status === 429) avisoFalha.current = muitasTentativas(await resposta.json().catch(() => null));
            else if (entrando && resposta.status === 401) setErros({ senha: "Email ou senha incorretos." });
            else if (!entrando && resposta.status === 409) setErros({ email: "Já existe uma conta com esse email." });
            else avisoFalha.current = falhar(entrando);
        } catch {
            avisoFalha.current = falhar(entrando);
        } finally {
            if (liberar) {
                emEnvio.current = false;
                setEnviando(false);
            }
        }
    }

    return {
        modo,
        trocarModo,
        valores,
        erros,
        mudar,
        mostrarSenha,
        alternarSenha: () => setMostrarSenha((atual) => !atual),
        enviando,
        enviar,
    };
}

function muitasTentativas(corpo: { error?: string } | null) {
    return avisoErro("Muitas tentativas", { descricao: corpo?.error ?? "Tente de novo em alguns minutos." });
}

function falhar(entrando: boolean) {
    return avisoErro(entrando ? "Não deu para entrar" : "Não deu para criar a conta", { descricao: "Tente de novo." });
}
