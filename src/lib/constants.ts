export const ROLES = ["Admin", "Recepcionista", "Entrenador"] as const;

export const METODOS_PAGO = ["Efectivo", "Tarjeta", "Transferencia", "Depósito"] as const;

export const ESTADOS_MEMBRESIA = ["Activa", "Por vencer", "Vencida", "Cancelada"] as const;

export const ESTADOS_PAGO = ["Pagado", "Parcial", "Pendiente"] as const;

export const TIPOS_MOVIMIENTO = ["Inscripcion", "Renovacion"] as const;

export const GENEROS = ["Masculino", "Femenino", "Otro"] as const;

export const DIAS_SEMANA = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
] as const;

export const COLORS = {
  primary: "#1a1a2e",
  accent: "#f5c518",
  success: "#22c55e",
  danger: "#ef4444",
  warning: "#f97316",
  background: "#f8f9fa",
} as const;
