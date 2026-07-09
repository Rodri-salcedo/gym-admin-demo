import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tipo = searchParams.get("tipo") || "ingresos-diarios";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    switch (tipo) {
      case "ingresos-diarios": {
        const startDate = new Date(today);
        startDate.setDate(startDate.getDate() - 29);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(today);
        endDate.setHours(23, 59, 59, 999);

        const pagos = await prisma.pago.findMany({
          where: {
            fechaPago: { gte: startDate, lte: endDate },
          },
          orderBy: { fechaPago: "asc" },
        });

        const grouped: Record<string, number> = {};
        for (const pago of pagos) {
          const key = pago.fechaPago.toISOString().split("T")[0];
          grouped[key] = (grouped[key] || 0) + pago.montoPagado;
        }

        const result = Object.entries(grouped).map(([fecha, total]) => ({
          fecha,
          total,
        }));

        return NextResponse.json(result);
      }

      case "ingresos-mensuales": {
        const startDate = new Date(today.getFullYear() - 1, today.getMonth(), 1);
        const endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        endDate.setHours(23, 59, 59, 999);

        const pagos = await prisma.pago.findMany({
          where: {
            fechaPago: { gte: startDate, lte: endDate },
          },
          orderBy: { fechaPago: "asc" },
        });

        const grouped: Record<string, number> = {};
        for (const pago of pagos) {
          const d = pago.fechaPago;
          const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
          grouped[key] = (grouped[key] || 0) + pago.montoPagado;
        }

        const result = Object.entries(grouped).map(([mes, total]) => ({
          mes,
          total,
        }));

        return NextResponse.json(result);
      }

      case "ingresos-metodo": {
        const pagos = await prisma.pago.findMany();

        const grouped: Record<string, number> = {};
        for (const pago of pagos) {
          grouped[pago.metodoPago] =
            (grouped[pago.metodoPago] || 0) + pago.montoPagado;
        }

        const result = Object.entries(grouped).map(([metodoPago, total]) => ({
          metodoPago,
          total,
        }));

        return NextResponse.json(result);
      }

      case "ingresos-membresia": {
        const pagos = await prisma.pago.findMany({
          include: {
            inscripcion: {
              include: { membresia: true },
            },
          },
        });

        const grouped: Record<string, { total: number; count: number }> = {};
        for (const pago of pagos) {
          const nombre = pago.inscripcion.membresia.nombre;
          if (!grouped[nombre]) {
            grouped[nombre] = { total: 0, count: 0 };
          }
          grouped[nombre].total += pago.montoPagado;
          grouped[nombre].count += 1;
        }

        const result = Object.entries(grouped).map(
          ([membresia, { total, count }]) => ({
            membresia,
            total,
            count,
          })
        );

        return NextResponse.json(result);
      }

      case "asistencia": {
        const startDate = new Date(today);
        startDate.setDate(startDate.getDate() - 29);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(today);
        endDate.setHours(23, 59, 59, 999);

        const asistencias = await prisma.asistencia.findMany({
          where: {
            fecha: { gte: startDate, lte: endDate },
          },
          orderBy: { fecha: "asc" },
        });

        const grouped: Record<string, number> = {};
        for (const a of asistencias) {
          const key = a.fecha.toISOString().split("T")[0];
          grouped[key] = (grouped[key] || 0) + 1;
        }

        const result = Object.entries(grouped).map(([fecha, count]) => ({
          fecha,
          count,
        }));

        return NextResponse.json(result);
      }

      default:
        return NextResponse.json(
          { error: "Tipo de reporte no válido" },
          { status: 400 }
        );
    }
  } catch (error) {
    return NextResponse.json(
      { error: "Error al generar reporte" },
      { status: 500 }
    );
  }
}
