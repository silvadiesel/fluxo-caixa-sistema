import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/connection";
import { user } from "@/db/schema/user";
import { and, eq, sql } from "drizzle-orm";
import { hashPassword, needsRehash, verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { hashDoEmail, ipDe, limparFalhas, tentar } from "@/lib/auth/limite";

// Email que não existe também passa pelo scrypt: pelo tempo de resposta não dá para saber quem tem conta.
const hashFicticio = hashPassword(randomBytes(16).toString("hex"));

export async function POST(request: NextRequest) {
    try {
        const corpo = await request.json().catch(() => null);
        // Email sem diferenciar maiúsculas: o teclado do celular costuma começar com maiúscula.
        const email = typeof corpo?.email === "string" ? corpo.email.trim().toLowerCase() : "";
        const senha = typeof corpo?.senha === "string" ? corpo.senha : "";

        if (!email || !senha) {
            return NextResponse.json({ error: "Email e senha são obrigatórios" }, { status: 400 });
        }

        // Toda tentativa conta; o acerto zera a do email. A do IP segue contando os acertos (30 em 15 min sobra para uso normal).
        const porEmail = { chave: `login:email:${hashDoEmail(email)}`, limite: 5 };
        const porIp = { chave: `login:ip:${ipDe(request)}`, limite: 30 };
        const bloqueado = await tentar([porEmail, porIp]);
        if (bloqueado) return bloqueado;

        // trim também no banco: contas antigas podem ter sido gravadas com espaço nas pontas.
        const [userData] = await db.select().from(user).where(sql`lower(trim(${user.email})) = ${email}`).limit(1);
        const senhaCorreta = await verifyPassword(senha, userData?.senha ?? (await hashFicticio));
        // Hash SHA-256 antigo confere rápido; o scrypt descartável iguala o tempo ao das outras contas.
        if (userData && needsRehash(userData.senha)) await verifyPassword(senha, await hashFicticio);

        if (!userData || !senhaCorreta) {
            return NextResponse.json({ error: "Email ou senha incorretos" }, { status: 401 });
        }
        await limparFalhas(porEmail.chave);

        // Migração transparente: senha ainda no formato SHA-256 antigo é regravada
        // com scrypt + salt agora que sabemos que ela confere.
        let senhaConferida = userData.senha;
        if (needsRehash(senhaConferida)) {
            const nova = await hashPassword(senha);
            // Só regrava se ninguém mexeu no hash desde a leitura (outro login migrando junto ou troca de senha).
            const [regravou] = await db
                .update(user)
                .set({ senha: nova })
                .where(and(eq(user.id, userData.id), eq(user.senha, senhaConferida)))
                .returning({ id: user.id });
            if (regravou) senhaConferida = nova;
            else {
                const [atual] = await db.select({ senha: user.senha }).from(user).where(eq(user.id, userData.id)).limit(1);
                if (!atual || !(await verifyPassword(senha, atual.senha))) {
                    return NextResponse.json({ error: "Email ou senha incorretos" }, { status: 401 });
                }
                senhaConferida = atual.senha;
            }
        }

        // A senha pode ter sido trocada enquanto este login conferia a antiga: aí a sessão não é criada.
        if (!(await createSession(userData.id, senhaConferida))) {
            return NextResponse.json({ error: "Email ou senha incorretos" }, { status: 401 });
        }

        return NextResponse.json(
            {
                message: "Login realizado com sucesso",
                user: {
                    id: userData.id,
                    nome: userData.nome,
                    email: userData.email,
                },
            },
            { status: 200 }
        );
    } catch (error) {
        console.error("Erro ao fazer login:", error);
        return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 });
    }
}
