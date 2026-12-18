import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db/connection";
import { sessao } from "@/db/schema/sessao";
import { user } from "@/db/schema/user";
import { eq } from "drizzle-orm";
import { requireUser } from "@/lib/auth/guard";
import { createSession } from "@/lib/auth/session";
import { limparFalhas, tentar } from "@/lib/auth/limite";
import { hashPassword, verifyPassword } from "@/lib/auth/password";

export async function PUT(request: NextRequest) {
    try {
        // O usuário alterado é sempre o da sessão; o userId do body é ignorado.
        const { userId, error: authError } = await requireUser();
        if (authError) return authError;

        const corpo = await request.json().catch(() => null);
        const texto = (v: unknown) => (typeof v === "string" ? v : "");
        const senhaAtual = texto(corpo?.senhaAtual);
        const novaSenha = texto(corpo?.novaSenha);
        const confirmarSenha = texto(corpo?.confirmarSenha);

        if (!senhaAtual || !novaSenha || !confirmarSenha) {
            return NextResponse.json(
                { error: "Todos os campos são obrigatórios" },
                { status: 400 }
            );
        }

        if (novaSenha !== confirmarSenha) {
            return NextResponse.json(
                { error: "A nova senha e confirmação não coincidem" },
                { status: 400 }
            );
        }

        if (novaSenha.length < 8) {
            return NextResponse.json(
                { error: "A nova senha deve ter pelo menos 8 caracteres" },
                { status: 400 }
            );
        }

        const porUsuario = { chave: `senha:usuario:${userId}`, limite: 5 };
        const bloqueado = await tentar([porUsuario]);
        if (bloqueado) return bloqueado;

        const existingUser = await db.select().from(user).where(eq(user.id, userId)).limit(1);

        if (existingUser.length === 0) {
            return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 });
        }

        const userData = existingUser[0];

        if (!(await verifyPassword(senhaAtual, userData.senha))) {
            return NextResponse.json({ error: "Senha atual incorreta" }, { status: 401 });
        }
        await limparFalhas(porUsuario.chave);

        if (await verifyPassword(novaSenha, userData.senha)) {
            return NextResponse.json(
                { error: "A nova senha deve ser diferente da senha atual" },
                { status: 400 }
            );
        }

        // Senha nova e fim das sessões abertas com a antiga na mesma transação; este aparelho recebe uma sessão nova.
        const senhaGravada = await hashPassword(novaSenha);
        await db.batch([
            db.update(user).set({ senha: senhaGravada }).where(eq(user.id, userId)),
            db.delete(sessao).where(eq(sessao.usuarioId, userId)),
        ]);
        // Outra troca de senha terminou depois desta: a senha que vale é a dela, e este aparelho precisa entrar de novo.
        if (!(await createSession(userId, senhaGravada))) {
            return NextResponse.json(
                { error: "A senha foi alterada em outro aparelho. Entre de novo." },
                { status: 409 }
            );
        }

        return NextResponse.json({ message: "Senha alterada com sucesso" }, { status: 200 });
    } catch (error) {
        console.error("Erro ao alterar senha:", error);
        return NextResponse.json({ error: "Erro interno do servidor" }, { status: 500 });
    }
}
