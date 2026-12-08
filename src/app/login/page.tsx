"use client";

import { useTelaLarga } from "@/lib/hooks/useTelaLarga";
import { LoginCelular } from "./_components/LoginCelular";
import { LoginComputador } from "./_components/LoginComputador";
import { useLogin } from "./useLogin";

export default function LoginPage() {
    const login = useLogin();
    return useTelaLarga() ? <LoginComputador login={login} /> : <LoginCelular login={login} />;
}
