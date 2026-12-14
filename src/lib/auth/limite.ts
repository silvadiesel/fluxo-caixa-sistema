import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db/connection";
import { tentativaAcesso } from "@/db/schema/tentativaAcesso";

const JANELA_MS = 15 * 60 * 1000;

export interface Regra {
    chave: string;
    limite: number;
}

/** IP de quem chamou. Na Vercel o `x-forwarded-for` é regravado pela plataforma, então o cliente não o forja. */
export function ipDe(request: Request): string {
    return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

/** Email entra na chave só como hash: a tabela não guarda o que foi digitado. */
export function hashDoEmail(email: string): string {
    return createHash("sha256").update(email).digest("hex");
}

/**
 * Conta esta tentativa em cada regra e devolve a resposta 429 se alguma passou do limite; `null` se pode seguir.
 * Contar antes de conferir a senha, num upsert só, impede que uma rajada em paralelo passe toda antes do primeiro incremento.
 */
export async function tentar(regras: Regra[]): Promise<Response | null> {
    const agora = Date.now();
    const vencida = sql`${tentativaAcesso.inicio} <= ${agora - JANELA_MS}`;
    let liberaEm = 0;

    for (const { chave, limite } of regras) {
        const [linha] = await db
            .insert(tentativaAcesso)
            .values({ chave, falhas: 1, inicio: agora })
            .onConflictDoUpdate({
                target: tentativaAcesso.chave,
                set: {
                    falhas: sql`case when ${vencida} then 1 else ${tentativaAcesso.falhas} + 1 end`,
                    inicio: sql`case when ${vencida} then ${agora} else ${tentativaAcesso.inicio} end`,
                },
            })
            .returning();
        if (linha.falhas > limite) liberaEm = Math.max(liberaEm, linha.inicio + JANELA_MS);
    }
    if (!liberaEm) return null;

    const segundos = Math.ceil((liberaEm - agora) / 1000);
    const minutos = Math.ceil(segundos / 60);
    return NextResponse.json(
        { error: `Tente de novo em ${minutos} ${minutos === 1 ? "minuto" : "minutos"}.` },
        { status: 429, headers: { "Retry-After": String(segundos) } },
    );
}

/** Zera a chave depois de um acerto, para os erros antigos não somarem com os próximos. */
export async function limparFalhas(chave: string): Promise<void> {
    await db.delete(tentativaAcesso).where(eq(tentativaAcesso.chave, chave));
}
