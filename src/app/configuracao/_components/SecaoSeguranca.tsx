import { useId } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { useSenha } from "../useSenha";

type Senha = ReturnType<typeof useSenha>;
type Campo = keyof Senha["valores"];

type SecaoSegurancaProps = {
    valores: Senha["valores"];
    erros: Senha["erros"];
    enviando: boolean;
    onMudar(campo: Campo, valor: string): void;
    onEnviar(): void;
};

const CAMPOS: { campo: Campo; rotulo: string; exemplo: string; autoComplete: string }[] = [
    { campo: "senhaAtual", rotulo: "Senha atual", exemplo: "Digite sua senha atual", autoComplete: "current-password" },
    { campo: "novaSenha", rotulo: "Nova senha", exemplo: "Digite a nova senha", autoComplete: "new-password" },
    { campo: "confirmarSenha", rotulo: "Confirmar nova senha", exemplo: "Confirme a nova senha", autoComplete: "new-password" },
];

export function SecaoSeguranca({ valores, erros, enviando, onMudar, onEnviar }: SecaoSegurancaProps) {
    const id = useId();
    return (
        <section aria-labelledby={`${id}-titulo`}>
            <h2 id={`${id}-titulo`} className="mb-0.5 font-titulo text-[17px] font-extrabold tracking-[-0.02em]">Segurança</h2>
            <p className="text-[12.5px] font-semibold text-muted-foreground">Configurações de segurança e privacidade</p>

            <form noValidate onSubmit={(e) => { e.preventDefault(); onEnviar(); }}>
                <div className="mt-3 mb-3.5 grid grid-cols-3 gap-3.5">
                    {CAMPOS.map(({ campo, rotulo, exemplo, autoComplete }) => {
                        const erro = erros[campo];
                        return (
                            <div key={campo} className="min-w-0">
                                <label htmlFor={`${id}-${campo}`}
                                    className="mb-1.5 block text-[11.5px] font-extrabold tracking-[0.07em] text-[#55607a] uppercase">
                                    {rotulo}
                                </label>
                                <input id={`${id}-${campo}`} type="password" autoComplete={autoComplete} placeholder={exemplo}
                                    value={valores[campo]} onChange={(e) => onMudar(campo, e.target.value)}
                                    aria-invalid={!!erro || undefined} aria-describedby={erro ? `${id}-${campo}-erro` : undefined}
                                    className={cn("w-full min-w-0 rounded-[14px] bg-background px-4 py-2.75 text-sm font-semibold outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-lima-forte",
                                        erro && "ring-2 ring-[#e2543a]")} />
                                {erro && <p id={`${id}-${campo}-erro`} className="mt-1 text-[12px] font-semibold text-[#c2412d]">{erro}</p>}
                            </div>
                        );
                    })}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Button type="submit" disabled={enviando}
                        className="h-auto cursor-pointer rounded-full px-4.25 py-2.75 text-[13.5px] font-extrabold">
                        Alterar senha
                    </Button>
                    <span className="text-[12px] font-semibold text-muted-foreground">A nova senha deve ter pelo menos 8 caracteres.</span>
                </div>
            </form>
        </section>
    );
}
