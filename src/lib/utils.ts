export function formatCurrency(amount: number): string {
  return `Q${amount.toFixed(2)}`;
}

export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("es-GT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatDateTime(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString("es-GT", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function calcularEstadoMembresia(
  fechaVencimiento: Date,
  saldoPendiente: number,
  diasPorVencer: number = 5
): string {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const venc = new Date(fechaVencimiento);
  venc.setHours(0, 0, 0, 0);

  if (saldoPendiente > 0) return "Por vencer";
  if (venc < hoy) return "Vencida";
  const diff = Math.floor((venc.getTime() - hoy.getTime()) / (1000 * 60 * 60 * 24));
  if (diff <= diasPorVencer) return "Por vencer";
  return "Activa";
}

export function calcularEstadoPago(
  totalPagar: number,
  totalPagado: number
): string {
  if (totalPagado >= totalPagar) return "Pagado";
  if (totalPagado > 0) return "Parcial";
  return "Pendiente";
}

export function getEdad(fechaNacimiento: Date | null | undefined): number {
  if (!fechaNacimiento) return 0;
  const hoy = new Date();
  const nac = new Date(fechaNacimiento);
  let edad = hoy.getFullYear() - nac.getFullYear();
  const mes = hoy.getMonth() - nac.getMonth();
  if (mes < 0 || (mes === 0 && hoy.getDate() < nac.getDate())) edad--;
  return edad;
}

export function generarCodigoCliente(): string {
  const prefix = "CLI";
  const rand = Math.floor(Math.random() * 90000) + 10000;
  return `${prefix}${rand}`;
}

export function buildWhatsAppUrl(
  telefono: string,
  mensaje: string
): string {
  const numero = telefono.replace(/[^0-9]/g, "");
  if (!numero) return "#";
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}

export function mensajeProximoVencer(
  nombreCliente: string,
  fechaVencimiento: Date,
  nombreGimnasio: string
): string {
  const fecha = formatDate(fechaVencimiento);
  return `Hola, ${nombreCliente}. Te saludamos de ${nombreGimnasio}. Te recordamos que tu membresía vence el día ${fecha}. Puedes acercarte a recepción para renovarla. ¡Te esperamos!`;
}

export function mensajeVencido(
  nombreCliente: string,
  fechaVencimiento: Date,
  nombreGimnasio: string
): string {
  const fecha = formatDate(fechaVencimiento);
  return `Hola, ${nombreCliente}. Tu membresía venció el día ${fecha}. Puedes acercarte a recepción para renovarla. Será un gusto atenderte.`;
}

export function mensajePagoPendiente(
  nombreCliente: string,
  saldo: number,
  nombreGimnasio: string
): string {
  return `Hola, ${nombreCliente}. Tienes un saldo pendiente de ${formatCurrency(saldo)}. Puedes acercarte a recepción para completar tu pago. Gracias.`;
}

export function mensajeAgradecimientoPago(
  nombreCliente: string,
  monto: number,
  nombreGimnasio: string
): string {
  return `Hola, ${nombreCliente}. Hemos recibido tu pago por ${formatCurrency(monto)}. Gracias por formar parte de ${nombreGimnasio}.`;
}

export function getToday(): Date {
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return hoy;
}

export function getFirstDayOfMonth(): Date {
  const hoy = new Date();
  return new Date(hoy.getFullYear(), hoy.getMonth(), 1);
}
