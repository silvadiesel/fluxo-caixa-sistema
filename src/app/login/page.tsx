"use client";

import { useTelaLarga } from "@/lib/hooks/useTelaLarga";
import { LoginComputador } from "./_components/LoginComputador";
import { useLogin } from "./useLogin";

export default function LoginPage() {
    const login = useLogin();
    return useTelaLarga() ? <LoginComputador login={login} /> : <LoginComputador login={login} />;
}
