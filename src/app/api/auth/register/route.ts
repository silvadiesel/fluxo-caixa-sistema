import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/connection";
import { user } from "@/db/schema/user";
import { sql } from "drizzle-orm";
import { hashPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { ipDe, tentar } from "@/lib/auth/limite";

export async function POST(request: NextRequest) {
    try {
        const corpo = await request.json().catch(() => null);
        const nome = typeof corpo?.nome === "string" ? corpo.nome.trim() : "";
        const email = typeof corpo?.email === "string" ? corpo.email.trim().toLowerCase() : "";
        const senha = typeof corpo?.senha === "string" ? corpo.senha : "";

        if (!nome || !email || !senha) {
            return NextResponse.json(
                { error: "Nome, email e senha são obrigatórios" },
                { status: 400 }
            );
        }

        if (String(senha).length < 8) {
            return NextResponse.json(
                { error: "A senha deve ter pelo menos 8 caracteres" },
                { status: 400 }
            );
        }

        // Toda tentativa conta, inclusive a que cria a conta: segura criação em massa e teste de quais emails existem.
        const bloqueado = await tentar([{ chave: `cadastro:ip:${ipDe(request)}`, limite: 5 }]);
        if (bloqueado) return bloqueado;

        const existingUser = await db.select().from(user).where(sql`lower(trim(${user.email})) = ${email}`).limit(1);

        if (existingUser.length > 0) {
            return NextResponse.json({ error: "Email já está em uso" }, { status: 409 });
        }

        const newUser = await db
            .insert(user)
            .values({
                nome,
                email,
                senha: await hashPassword(senha),
            })
            .returning();

        await createSession(newUser[0].id, newUser[0].senha);

        return NextResponse.json(
            {
                message: "Usuário criado com sucesso",
                user: {
                    id: newUser[0].id,
                    nome: newUser[0].nome,
                    email: newUser[0].email,
                },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("Erro ao criar usuário:", error);
        return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 });
    }
}
