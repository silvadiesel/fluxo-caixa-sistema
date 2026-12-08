import { createElement } from "react";
import { toast } from "sonner";

export type AcaoAviso = { rotulo: string; onClick(): void };

type OpcoesAviso = {
    id?: string | number;
    descricao?: string;
    acao?: AcaoAviso;
};

function acaoDoToast(acao?: AcaoAviso) {
    return acao && { label: acao.rotulo, onClick: () => acao.onClick() };
}

export function avisoOk(titulo: string, { id, descricao, acao }: OpcoesAviso = {}) {
    return toast.success(createElement("span", { role: "status" }, titulo), {
        id,
        description: descricao,
        action: acaoDoToast(acao),
        duration: acao ? 6000 : 4000,
        closeButton: false,
    });
}

export function avisoNeutro(titulo: string, { descricao }: { descricao?: string } = {}) {
    return toast.info(titulo, { description: descricao, duration: 4000 });
}

export function avisoErro(titulo: string, { id, descricao, acao }: OpcoesAviso = {}) {
    return toast.error(titulo, {
        id,
        description: descricao,
        action: acaoDoToast(acao),
        duration: Infinity,
        closeButton: true,
    });
}

export function fecharAviso(id: string | number) {
    toast.dismiss(id);
}

export function avisoCarregando(titulo: string) {
    return toast.loading(titulo);
}

/**
 * Para o `onInteractOutside` de modal e folha: o aviso fica em outro portal, então o Radix trataria o clique
 * nele como clique fora e fecharia a confirmação antes do "Tentar de novo" rodar.
 */
export function manterAbertoAoClicarNoAviso(evento: { target: EventTarget | null; preventDefault(): void }) {
    if (evento.target instanceof Element && evento.target.closest("[data-sonner-toast]")) evento.preventDefault();
}
