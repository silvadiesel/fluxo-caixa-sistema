import { useId } from "react";
import { botaoFolhaCls } from "@/components/lancamento/Folha";
import { cn } from "@/lib/utils";
import type { useSenha } from "../../useSenha";

type Senha = ReturnType<typeof useSenha>;
type Campo = keyof Senha["valores"];

type SegurancaCelularProps = {
    valores: Senha["valores"];
    erros: Senha["erros"];
    enviando: boolean;
    onMudar(campo: Campo, valor: string): void;
    onEnviar(): void;
};

const CAMPOS: { campo: Campo; rotulo: string; exemplo: string; autoComplete: string }[] = [
    { campo: "senhaAtual", rotulo: "Senha atual", exemplo: "Sua senha atual", autoComplete: "current-password" },
    { campo: "novaSenha", rotulo: "Nova senha", exemplo: "Nova senha", autoComplete: "new-password" },
    { campo: "confirmarSenha", rotulo: "Confirmar nova senha", exemplo: "Repita a nova senha", autoComplete: "new-password" },
];

export function SegurancaCelular({ valores, erros, enviando, onMudar, onEnviar }: SegurancaCelularProps) {
    const id = useId();
    return (
        <form noValidate onSubmit={(e) => { e.preventDefault(); onEnviar(); }} className="rounded-3xl bg-card p-4 ring-1 ring-border">
            {CAMPOS.map(({ campo, rotulo, exemplo, autoComplete }) => {
                const erro = erros[campo];
                return (
                    <div key={campo} className="mb-3">
                        <label htmlFor={`${id}-${campo}`}
                            className="mb-1.5 block text-[11px] font-extrabold tracking-[0.07em] text-[#55607a] uppercase">
                            {rotulo}
                        </label>
                        <input id={`${id}-${campo}`} type="password" autoComplete={autoComplete} placeholder={exemplo}
                            value={valores[campo]} onChange={(e) => onMudar(campo, e.target.value)}
                            aria-invalid={!!erro || undefined} aria-describedby={erro ? `${id}-${campo}-erro` : undefined}
                            className={cn("w-full min-w-0 rounded-[14px] bg-background px-3.5 py-3.25 text-[15px] font-semibold outline-none placeholder:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-lima-forte",
                                erro && "ring-2 ring-[#e2543a]")} />
                        {erro && <p id={`${id}-${campo}-erro`} className="mt-1 text-[12px] font-semibold text-[#c2412d]">{erro}</p>}
                    </div>
                );
            })}
            <p className="mx-0.5 mt-0.5 mb-3.5 text-[12.5px] font-semibold text-muted-foreground">A nova senha deve ter pelo menos 8 caracteres.</p>
            <button type="submit" disabled={enviando}
                className={cn(botaoFolhaCls, "block w-full bg-primary text-primary-foreground disabled:cursor-default disabled:opacity-50")}>
                Alterar senha
            </button>
        </form>
    );
}
