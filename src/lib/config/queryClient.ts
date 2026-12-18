import { isServer, QueryClient } from "@tanstack/react-query";

function criarQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                // Por 30 s (por exemplo, entre o hover no menu e o clique) o cache vale sem novo pedido;
                // depois disso a tela mostra o cache e atualiza por baixo.
                staleTime: 30_000,
                // Como antes do cache: a falha vira aviso na hora, e voltar para a aba do navegador não refaz pedidos.
                retry: false,
                refetchOnWindowFocus: false,
            },
        },
    });
}

let doNavegador: QueryClient | undefined;

/**
 * O cache é um só no navegador, para sobreviver à troca de página. Os hooks recebem o client direto,
 * sem Provider. No servidor cada chamada ganha um client novo, para nada ficar guardado entre pedidos.
 */
export function getQueryClient() {
    if (isServer) return criarQueryClient();
    return (doNavegador ??= criarQueryClient());
}

/**
 * Depois de salvar algo, todo o cache fica velho e as telas abertas buscam de novo. O cancelamento vem antes porque
 * uma primeira carga ainda em andamento não seria refeita: traria a lista sem o que acabou de ser salvo.
 */
export async function invalidarCache() {
    const client = getQueryClient();
    await client.cancelQueries();
    await client.invalidateQueries();
}
