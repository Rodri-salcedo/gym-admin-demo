import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfNextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    const startOfTomorrow = new Date(today);
    startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);

    const [
      clientesActivos,
      clientesVencidos,
      clientesPorVencer,
      ingresosDiaResult,
      ingresosMesResult,
      cuentasPorCobrarResult,
      nuevasInscripcionesMes,
      renovacionesMes,
      totalPagosDia,
      totalPagosMes,
    ] = await Promise.all([
      prisma.inscripcion.findMany({
        where: {
          estadoMembresia: "Activa",
          saldoPendiente: 0,
        },
        select: { clienteId: true },
        distinct: ["clienteId"],
      }),
      prisma.inscripcion.findMany({
        where: { estadoMembresia: "Vencida" },
        select: { clienteId: true },
        distinct: ["clienteId"],
      }),
      prisma.inscripcion.findMany({
        where: {
          estadoMembresia: "Por vencer",
          saldoPendiente: 0,
        },
        select: { clienteId: true },
        distinct: ["clienteId"],
      }),
      prisma.pago.aggregate({
        _sum: { montoPagado: true },
        where: {
          fechaPago: { gte: today, lt: startOfTomorrow },
        },
      }),
      prisma.pago.aggregate({
        _sum: { montoPagado: true },
        where: {
          fechaPago: { gte: startOfMonth, lt: startOfNextMonth },
        },
      }),
      prisma.inscripcion.aggregate({
        _sum: { saldoPendiente: true },
        where: { saldoPendiente: { gt: 0 } },
      }),
      prisma.inscripcion.count({
        where: {
          tipoMovimiento: "Inscripcion",
          fechaInicio: { gte: startOfMonth, lt: startOfNextMonth },
        },
      }),
      prisma.inscripcion.count({
        where: {
          tipoMovimiento: "Renovacion",
          fechaInicio: { gte: startOfMonth, lt: startOfNextMonth },
        },
      }),
      prisma.pago.count({
        where: {
          fechaPago: { gte: today, lt: startOfTomorrow },
        },
      }),
      prisma.pago.count({
        where: {
          fechaPago: { gte: startOfMonth, lt: startOfNextMonth },
        },
      }),
    ]);

    return NextResponse.json({
      clientesActivos: clientesActivos.length,
      clientesVencidos: clientesVencidos.length,
      clientesPorVencer: clientesPorVencer.length,
      ingresosDia: ingresosDiaResult._sum.montoPagado || 0,
      ingresosMes: ingresosMesResult._sum.montoPagado || 0,
      cuentasPorCobrar: cuentasPorCobrarResult._sum.saldoPendiente || 0,
      nuevasInscripcionesMes,
      renovacionesMes,
      totalPagosDia,
      totalPagosMes,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Error al obtener datos del dashboard" },
      { status: 500 }
    );
  }
}
