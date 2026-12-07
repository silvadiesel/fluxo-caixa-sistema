"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";

// Provisória: a tela nova entra na Task 3 do plano do Calendário.
export default function CalendarioPage() {
  return (
    <ProtectedRoute>
      <main className="p-6">
        <h1 className="text-2xl font-bold">Calendário</h1>
        <p className="text-muted-foreground">Calendário em refatoração</p>
      </main>
    </ProtectedRoute>
  );
}
