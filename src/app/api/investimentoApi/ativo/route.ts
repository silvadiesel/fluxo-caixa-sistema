import { NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db/connection";
import { user } from "@/db/schema/user";
import { requireUser } from "@/lib/auth/guard";
import { badRequest, ok, readJson } from "@/lib/https";
import { ativoSchema } from "@/lib/validator/investimentoValidator";

/** Liga ou desliga a área para a conta. Desligar não apaga os investimentos. */
export async function PUT(req: NextRequest) {
    const { userId, error: authError } = await requireUser();
    if (authError) return authError;

    const { data, error } = await readJson(req, ativoSchema);
    if (error || !data) return error!;

    try {
        await db.update(user).set({ investimentosAtivo: data.ativo }).where(eq(user.id, userId));
        return ok({ ativo: data.ativo });
    } catch (err) {
        console.error("Erro ao mudar a área de investimentos:", err);
        return badRequest("Erro ao salvar a preferência");
    }
}
