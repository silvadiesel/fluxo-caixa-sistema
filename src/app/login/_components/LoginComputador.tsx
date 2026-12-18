import Image from "next/image";
import type { useLogin } from "../useLogin";
import { FormularioLogin } from "./FormularioLogin";
import { PlantaAnimada } from "./PlantaAnimada";

type Login = ReturnType<typeof useLogin>;

export function LoginComputador({ login }: { login: Login }) {
    return (
        // O zoom encolhe a tela inteira em janelas estreitas; a altura volta a ser a da janela dividindo pelo mesmo zoom.
        // min-h e o formulário no fluxo: se a janela for mais baixa que o cadastro, a página cresce e rola.
        <div className="relative grid min-h-[calc(var(--altura-tela)/var(--zoom-login))] overflow-x-hidden bg-pontilhado text-foreground zoom-(--zoom-login)">
            <div className="absolute top-9 left-11 z-2 flex items-center gap-2.5 font-titulo text-[25px] font-extrabold tracking-[-0.035em] whitespace-nowrap">
                <Image src="/marca/icone.png" alt="" width={35} height={36} className="h-9 w-auto" />
                <span>
                    mabi <span className="font-bold text-muted-foreground">finanças</span>
                </span>
            </div>

            <div className="absolute inset-y-0 left-11 flex w-105 flex-col justify-center gap-4.5">
                <p className="font-titulo text-[56px] leading-[1.14] font-extrabold tracking-[-0.045em]">
                    Cuidar do <mark className="rounded-2xl bg-lima px-3 pb-1 text-inherit">caixa</mark> não precisa ser{" "}
                    <mark className="rounded-2xl bg-coral px-3 pb-1 text-inherit">chato</mark>.
                </p>
                <p className="max-w-110 text-[15px] leading-[1.45] font-semibold text-[#55607a]">
                    Controle total do seu fluxo de caixa em uma plataforma simples e intuitiva.
                </p>
            </div>

            <div className="absolute bottom-0 left-1/2 flex h-4/5 w-100 -translate-x-1/2 items-end justify-center overflow-hidden rounded-t-full bg-[#d2f89e]">
                <PlantaAnimada className="mb-15.5 h-77 w-59" />
            </div>

            <div className="relative z-3 mr-14 self-center justify-self-end py-6">
                {/* O formulário desfaz o zoom: o cartão ocupa a mesma largura reduzida, com texto e campos no tamanho normal. */}
                <div className="zoom-[calc(1/var(--zoom-login))]">
                    <FormularioLogin login={login} variante="computador" />
                </div>
            </div>
        </div>
    );
}
