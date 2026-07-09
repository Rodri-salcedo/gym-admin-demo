import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const clienteId = searchParams.get("clienteId");
    const fechaInicio = searchParams.get("fechaInicio");
    const fechaFin = searchParams.get("fechaFin");
    const metodoPago = searchParams.get("metodoPago");

    const where: Record<string, unknown> = {};
    if (clienteId) where.clienteId = parseInt(clienteId);
    if (metodoPago) where.metodoPago = metodoPago;

    if (fechaInicio || fechaFin) {
      const fecha: Record<string, Date> = {};
      if (fechaInicio) fecha.gte = new Date(fechaInicio);
      if (fechaFin) {
        const endDate = new Date(fechaFin);
        endDate.setHours(23, 59, 59, 999);
        fecha.lte = endDate;
      }
      where.fechaPago = fecha;
    }

    const pagos = await prisma.pago.findMany({
      where,
      include: {
        cliente: true,
        inscripcion: true,
      },
      orderBy: { fechaPago: "desc" },
    });

    return NextResponse.json(pagos);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al obtener pagos" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const inscripcion = await prisma.inscripcion.findUnique({
      where: { id: body.inscripcionId },
    });

    if (!inscripcion) {
      return NextResponse.json(
        { error: "Inscripción no encontrada" },
        { status: 404 }
      );
    }

    const montoPagado = body.montoPagado;

    if (montoPagado > inscripcion.saldoPendiente) {
      return NextResponse.json(
        {
          error:
            "El monto pagado no puede exceder el saldo pendiente de la inscripción",
        },
        { status: 400 }
      );
    }

    const pago = await prisma.pago.create({
      data: {
        clienteId: body.clienteId,
        inscripcionId: body.inscripcionId,
        fechaPago: new Date(),
        montoPagado,
        metodoPago: body.metodoPago || "Efectivo",
        numeroComprobante: body.numeroComprobante || "",
        observaciones: body.observaciones || "",
      },
      include: {
        cliente: true,
        inscripcion: true,
      },
    });

    const newTotalPagado = inscripcion.totalPagado + montoPagado;
    const newSaldoPendiente = inscripcion.saldoPendiente - montoPagado;

    let estadoPago = "Pendiente";
    if (newSaldoPendiente <= 0) {
      estadoPago = "Pagado";
    } else if (newTotalPagado > 0) {
      estadoPago = "Parcial";
    }

    await prisma.inscripcion.update({
      where: { id: body.inscripcionId },
      data: {
        totalPagado: newTotalPagado,
        saldoPendiente: newSaldoPendiente,
        estadoPago,
      },
    });

    return NextResponse.json(pago, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Error al crear pago" },
      { status: 500 }
    );
  }
}
