import { useId } from "react";
import { cn } from "@/lib/utils";
import type { CampoLogin, useLogin } from "../useLogin";

type Login = ReturnType<typeof useLogin>;

const CAMPOS: Record<CampoLogin, { rotulo: string; exemplo: string; tipo: "text" | "email" | "senha" }> = {
    nome: { rotulo: "Nome completo", exemplo: "Seu nome completo", tipo: "text" },
    email: { rotulo: "Email", exemplo: "seu@email.com", tipo: "email" },
    senha: { rotulo: "Senha", exemplo: "Sua senha", tipo: "senha" },
    confirmarSenha: { rotulo: "Confirmar senha", exemplo: "Confirme sua senha", tipo: "senha" },
};

const TEXTOS = {
    entrar: {
        titulo: "Bem-vindo",
        campos: ["email", "senha"] as CampoLogin[],
        botao: "Entrar",
        enviando: "Entrando…",
        pergunta: "Não tem uma conta?",
        troca: "Criar conta",
    },
    criar: {
        titulo: "Criar conta",
        campos: ["nome", "email", "senha", "confirmarSenha"] as CampoLogin[],
        botao: "Criar conta",
        enviando: "Criando conta…",
        pergunta: "Já tem uma conta?",
        troca: "Fazer login",
    },
};

function autoComplete(campo: CampoLogin, criando: boolean) {
    if (campo === "nome") return "name";
    if (campo === "email") return "email";
    return criando ? "new-password" : "current-password";
}

// No computador em tela de toque (tablet deitado) o zoom encolhe "mostrar" e o link de troca para menos de 44px:
// um ::after invisível dá a área de toque sem mexer no visual. O cálculo desfaz o zoom da raiz.
const TOQUE_NO_ZOOM = "pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:h-[calc(44px/var(--zoom-login))] pointer-coarse:after:w-[max(100%,calc(44px/var(--zoom-login)))] pointer-coarse:after:-translate-1/2";

export function FormularioLogin({ login, variante }: { login: Login; variante: "computador" | "celular" }) {
    const id = useId();
    const { modo, valores, erros, mudar, mostrarSenha, alternarSenha, enviando, enviar, trocarModo } = login;
    const textos = TEXTOS[modo];
    const celular = variante === "celular";

    return (
        <div className={cn("rounded-[28px] bg-card", celular
            ? "px-5 pt-5.5 pb-4.5 ring-1 ring-border sm:px-6 sm:pt-7 sm:pb-6"
            : "w-100 px-7.5 pt-7.5 pb-6 shadow-[0_30px_70px_rgba(43,54,72,0.28)]")}>
            <h1 className={cn("font-titulo font-extrabold tracking-[-0.02em]",
                celular ? "mb-4 text-center text-[24px]" : "mb-4.5 text-[26px]")}>{textos.titulo}</h1>

            <form noValidate onSubmit={(e) => { e.preventDefault(); void enviar(); }}>
                {textos.campos.map((campo) => {
                    const { rotulo, exemplo, tipo } = CAMPOS[campo];
                    const erro = erros[campo];
                    const ehSenha = tipo === "senha";
                    return (
                        <div key={campo} className={celular ? "mb-3.5 sm:mb-4.5" : "mb-3.25"}>
                            <label htmlFor={`${id}-${campo}`}
                                className="mb-1.5 block text-[11.5px] font-extrabold tracking-[0.07em] text-[#55607a] uppercase">
                                {rotulo}
                            </label>
                            <div className="relative">
                                <input id={`${id}-${campo}`} type={ehSenha ? (mostrarSenha ? "text" : "password") : tipo}
                                    autoComplete={autoComplete(campo, modo === "criar")} placeholder={exemplo}
                                    value={valores[campo]} onChange={(e) => mudar(campo, e.target.value)}
                                    aria-invalid={!!erro || undefined} aria-describedby={erro ? `${id}-${campo}-erro` : undefined}
                                    className={cn("w-full min-w-0 rounded-[14px] bg-background px-3.5 font-semibold outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-lima-forte",
                                        celular ? "py-3.5 text-[15.5px] sm:py-4.5" : "py-3 text-[14.5px]",
                                        campo === "senha" && "pr-20",
                                        erro && "ring-2 ring-[#e2543a]")} />
                                {campo === "senha" && (
                                    <button type="button" onClick={alternarSenha}
                                        className={cn("absolute top-1/2 right-1 -translate-y-1/2 cursor-pointer rounded-[10px] px-2 py-2 text-[12px] font-extrabold text-muted-foreground hover:text-foreground",
                                            celular ? "min-h-11" : TOQUE_NO_ZOOM)}>
                                        {mostrarSenha ? "ocultar" : "mostrar"}
                                    </button>
                                )}
                            </div>
                            {erro && <p id={`${id}-${campo}-erro`} className="mt-1 text-[12px] font-semibold text-[#c2412d]">{erro}</p>}
                        </div>
                    );
                })}

                <button type="submit" disabled={enviando}
                    className={cn("flex w-full cursor-pointer justify-center rounded-full bg-primary font-extrabold text-primary-foreground disabled:cursor-default disabled:opacity-70",
                        celular ? "p-4 text-[16px] sm:p-5" : "p-3.5 text-[15px]",
                        modo === "criar" && "mt-1.5")}>
                    {enviando ? textos.enviando : textos.botao}
                </button>
            </form>

            <p className={cn("mt-3.5 text-center font-semibold text-muted-foreground", celular ? "text-[14px]" : "text-[13.5px]")}>
                {textos.pergunta}{" "}
                {/* No celular, -my-3 devolve à linha a altura que o py-3 acrescenta: a área de toque cresce sem mexer no texto. */}
                <button type="button" onClick={trocarModo} disabled={enviando}
                    className={cn("cursor-pointer font-extrabold text-foreground underline disabled:cursor-default", celular ? "-my-3 py-3" : `relative ${TOQUE_NO_ZOOM}`)}>
                    {textos.troca}
                </button>
            </p>
        </div>
    );
}
