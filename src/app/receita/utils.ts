export type StatusUI = "todos" | "Recebido" | "Pendente" | "Cancelado";
export type StatusAPI = "pago" | "pendente" | "cancelado";

export const uiToApiStatus: Record<Exclude<StatusUI, "todos">, StatusAPI> = {
  Recebido: "pago",
  Pendente: "pendente",
  Cancelado: "cancelado",
};

export const apiToUiStatus: Record<StatusAPI, Exclude<StatusUI, "todos">> = {
  pago: "Recebido",
  pendente: "Pendente",
  cancelado: "Cancelado",
};
