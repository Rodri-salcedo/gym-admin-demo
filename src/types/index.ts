export type {
  Cliente,
  Membresia,
  Inscripcion,
  Pago,
  Coach,
  Actividad,
  Asistencia,
  Usuario,
  Configuracion,
} from "@prisma/client";

export interface DashboardKPI {
  label: string;
  value: number | string;
  color: string;
  icon?: string;
}

export interface IngresoPorMetodo {
  metodo: string;
  total: number;
}

export interface IngresoPorMembresia {
  nombre: string;
  total: number;
  cantidad: number;
}
