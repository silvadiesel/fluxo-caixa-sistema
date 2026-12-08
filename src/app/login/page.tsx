"use client";

import { useTelaLarga, useTelaMedida } from "@/lib/hooks/useTelaLarga";
import { LoginCelular } from "./_components/LoginCelular";
import { LoginComputador } from "./_components/LoginComputador";
import { useLogin } from "./useLogin";

export default function LoginPage() {
    const login = useLogin();
    const telaLarga = useTelaLarga();
    // Sem medir, o servidor mandaria o layout do celular e o computador piscaria nele antes de trocar.
    if (!useTelaMedida()) return null;
    return telaLarga ? <LoginComputador login={login} /> : <LoginCelular login={login} />;
}
