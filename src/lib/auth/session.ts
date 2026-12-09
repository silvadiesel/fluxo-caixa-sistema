import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { and, eq, gt, lt, or, sql } from "drizzle-orm";
import { db } from "@/db/connection";
import { sessao } from "@/db/schema/sessao";
import { user } from "@/db/schema/user";

const COOKIE_NAME = "fc_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 dias

interface SessionUser {
    userId: number;
}

const hashDoToken = (token: string) => createHash("sha256").update(token).digest("hex");

/**
 * Abre uma sessão neste aparelho: grava o hash do token no banco e o token no cookie.
 * `senhaConferida` é o hash de senha que a rota acabou de validar. A sessão só é gravada se ele ainda for o do
 * banco, no mesmo comando: uma troca de senha que termine durante o login não deixa uma sessão com a senha antiga.
 * Devolve `false` quando a senha mudou no meio do caminho.
 */
export async function createSession(userId: number, senhaConferida: string): Promise<boolean> {
    const token = randomBytes(32).toString("base64url");
    const agora = Date.now();
    const store = await cookies();
    const anterior = store.get(COOKIE_NAME)?.value;

    // Sai junto a sessão que este aparelho tinha antes (login por cima de outro login) e as vencidas do usuário.
    await db.delete(sessao).where(
        or(
            and(eq(sessao.usuarioId, userId), lt(sessao.expiraEm, agora)),
            anterior ? eq(sessao.id, hashDoToken(anterior)) : undefined,
        ),
    );
    const gravada = await db.run(sql`
        insert into sessao (id, usuario_id, expira_em)
        select ${hashDoToken(token)}, ${user.id}, ${agora + MAX_AGE_SECONDS * 1000} from ${user}
        where ${user.id} = ${userId} and ${user.senha} = ${senhaConferida}`);
    if (gravada.rowsAffected === 0) return false;

    store.set(COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: MAX_AGE_SECONDS,
    });
    return true;
}

/** Encerra só a sessão deste aparelho: o token deixa de valer mesmo se alguém tiver copiado o cookie. */
export async function destroySession(): Promise<void> {
    const store = await cookies();
    const token = store.get(COOKIE_NAME)?.value;
    // O cookie sai antes: se o banco falhar, este navegador já não volta logado.
    store.delete(COOKIE_NAME);
    if (token) await db.delete(sessao).where(eq(sessao.id, hashDoToken(token)));
}

/**
 * Identidade autenticada da requisição. É a ÚNICA fonte de verdade do usuarioId
 * nas rotas — nunca confie no usuarioId vindo da query string ou do body.
 */
export async function getSession(): Promise<SessionUser | null> {
    const store = await cookies();
    const token = store.get(COOKIE_NAME)?.value;
    if (!token) return null;

    const [atual] = await db
        .select({ userId: sessao.usuarioId })
        .from(sessao)
        .innerJoin(user, eq(user.id, sessao.usuarioId))
        .where(and(eq(sessao.id, hashDoToken(token)), gt(sessao.expiraEm, Date.now())))
        .limit(1);

    return atual ?? null;
}
