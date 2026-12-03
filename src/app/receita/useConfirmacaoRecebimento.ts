import { useRef, useState } from "react";

type Opcoes = {
    hoje: string;
    onConfirmar(data: string): Promise<boolean>;
    onFechar(): void;
};

export function useConfirmacaoRecebimento({ hoje, onConfirmar, onFechar }: Opcoes) {
    const [data, setData] = useState(hoje);
    const [ocupado, setOcupado] = useState(false);
    const confirmando = useRef(false);

    function fechar() {
        if (!confirmando.current) onFechar();
    }

    async function confirmar() {
        if (confirmando.current) return;
        // A ref barra o segundo clique que chega antes de o estado desligar o botão.
        confirmando.current = true;
        setOcupado(true);
        try {
            if (await onConfirmar(data)) onFechar();
        } finally {
            confirmando.current = false;
            setOcupado(false);
        }
    }

    return { data, setData, ocupado, fechar, confirmar };
}
