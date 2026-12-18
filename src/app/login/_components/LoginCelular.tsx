import Image from "next/image";
import { cn } from "@/lib/utils";
import type { useLogin } from "../useLogin";
import { FormularioLogin } from "./FormularioLogin";
import { PlantaAnimada } from "./PlantaAnimada";

type Login = ReturnType<typeof useLogin>;

export function LoginCelular({ login }: { login: Login }) {
    const criando = login.modo === "criar";
    return (
        <div className="min-h-(--altura-tela) overflow-x-hidden bg-pontilhado text-foreground">
            <div className={cn("flex flex-col rounded-b-[36px] bg-[#d2f89e] px-5.5 pt-4", criando && "pb-4")}>
                <div className="flex items-center gap-2 font-titulo text-[21px] font-extrabold tracking-[-0.035em] whitespace-nowrap">
                    <Image src="/marca/icone.png" alt="" width={29} height={30} className="h-7.5 w-auto" />
                    <span>
                        mabi <span className="font-bold text-muted-foreground">finanças</span>
                    </span>
                </div>
                {/* Sai da tela no cadastro para os quatro campos caberem; ao voltar, monta de novo e cresce outra vez. */}
                {!criando && <PlantaAnimada className="mx-auto mb-3.5 h-38.5 w-29.5 sm:h-55.5 sm:w-42.5" />}
            </div>

            {/* No tablet a frase vai em duas linhas e o cartão fica um pouco mais largo que ela; no celular os dois ocupam a tela. */}
            <div className="mx-auto w-fit">
                <p className="px-5.5 pt-4.5 pb-3.5 text-center font-titulo text-[29px] leading-[1.14] font-extrabold tracking-[-0.04em]">
                    Cuidar do <mark className="rounded-[11px] bg-lima px-2.25 pb-0.5 text-inherit">caixa</mark>{" "}
                    <br className="max-sm:hidden" />
                    não precisa ser <mark className="rounded-[11px] bg-coral px-2.25 pb-0.5 text-inherit">chato</mark>.
                </p>

                <div className="mx-4 mb-5.5 sm:mx-auto sm:w-100">
                    <FormularioLogin login={login} variante="celular" />
                </div>
            </div>
        </div>
    );
}
