import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db/connection";
import { user } from "@/db/schema/user";

const COOKIE_NAME = "fc_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 dias

interface SessionUser {
    userId: number;
}

interface SessionPayload {
    uid: number;
    exp: number;
    /** Marca da senha gravada quando o cookie foi emitido: trocar a senha invalida os cookies antigos. */
    sv: string;
}

function getSecret(): string {
    const secret = process.env.SESSION_SECRET;
    if (!secret || secret.length < 32) {
        throw new Error(
            "SESSION_SECRET ausente ou muito curto (mínimo 32 caracteres). Defina no .env e no ambiente de produção."
        );
    }
    return secret;
}

function sign(value: string): string {
    return createHmac("sha256", getSecret()).update(value).digest("base64url");
}

function encode(payload: SessionPayload): string {
    const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
    return `${body}.${sign(body)}`;
}

function decode(token: string): SessionPayload | null {
    const [body, signature] = token.split(".");
    if (!body || !signature) return null;

    const expected = Buffer.from(sign(body));
    const received = Buffer.from(signature);
    if (expected.length !== received.length) return null;
    if (!timingSafeEqual(expected, received)) return null;

    try {
        const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as SessionPayload;
        if (typeof payload.uid !== "number" || typeof payload.exp !== "number" || typeof payload.sv !== "string") return null;
        if (payload.exp < Date.now()) return null;
        return payload;
    } catch {
        return null;
    }
}

function marcaDaSenha(senhaHash: string): string {
    return sign(`senha:${senhaHash}`).slice(0, 16);
}

/** Emite o cookie de sessão assinado para o usuário, preso ao hash de senha gravado agora. */
export async function createSession(userId: number, senhaHash: string): Promise<void> {
    const token = encode({ uid: userId, exp: Date.now() + MAX_AGE_SECONDS * 1000, sv: marcaDaSenha(senhaHash) });
    const store = await cookies();

    store.set(COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: MAX_AGE_SECONDS,
    });
}

export async function destroySession(): Promise<void> {
    const store = await cookies();
    store.delete(COOKIE_NAME);
}

/**
 * Identidade autenticada da requisição. É a ÚNICA fonte de verdade do usuarioId
 * nas rotas — nunca confie no usuarioId vindo da query string ou do body.
 */
export async function getSession(): Promise<SessionUser | null> {
    const store = await cookies();
    const token = store.get(COOKIE_NAME)?.value;
    if (!token) return null;

    const payload = decode(token);
    if (!payload) return null;

    const [atual] = await db.select({ senha: user.senha }).from(user).where(eq(user.id, payload.uid)).limit(1);
    if (!atual) return null;
    const recebida = Buffer.from(payload.sv);
    const esperada = Buffer.from(marcaDaSenha(atual.senha));
    if (recebida.length !== esperada.length || !timingSafeEqual(recebida, esperada)) return null;

    return { userId: payload.uid };
}
