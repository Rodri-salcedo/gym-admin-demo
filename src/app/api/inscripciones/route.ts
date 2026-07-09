import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const estadoPago = searchParams.get("estadoPago");
    const estadoMembresia = searchParams.get("estadoMembresia");
    const clienteId = searchParams.get("clienteId");

    const where: Record<string, unknown> = {};
    if (estadoPago) where.estadoPago = estadoPago;
    if (estadoMembresia) where.estadoMembresia = estadoMembresia;
    if (clienteId) where.clienteId = parseInt(clienteId);

    const inscripciones = await prisma.inscripcion.findMany({
      where,
      include: {
        cliente: true,
        membresia: true,
      },
      orderBy: { fechaInicio: "desc" },
    });

    return NextResponse.json(inscripciones);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al obtener inscripciones" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const membresia = await prisma.membresia.findUnique({
      where: { id: body.membresiaId },
    });

    if (!membresia) {
      return NextResponse.json(
        { error: "Membresía no encontrada" },
        { status: 404 }
      );
    }

    const fechaInicio = new Date(body.fechaInicio);
    const fechaVencimiento = new Date(fechaInicio);
    fechaVencimiento.setDate(fechaVencimiento.getDate() + membresia.duracionDias);

    const precioBase = membresia.precio;
    const descuento = body.descuento || 0;
    const recargo = body.recargo || 0;
    const totalPagar = precioBase - descuento + recargo;
    const totalPagado = 0;
    const saldoPendiente = totalPagar;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const vencimientoDate = new Date(fechaVencimiento);
    vencimientoDate.setHours(0, 0, 0, 0);

    const estadoMembresia = vencimientoDate >= today ? "Activa" : "Vencida";

    const inscripcion = await prisma.inscripcion.create({
      data: {
        clienteId: body.clienteId,
        membresiaId: body.membresiaId,
        fechaInicio,
        fechaVencimiento,
        precioBase,
        descuento,
        recargo,
        totalPagar,
        totalPagado,
        saldoPendiente,
        estadoPago: "Pendiente",
        estadoMembresia,
        tipoMovimiento: body.tipoMovimiento || "Inscripcion",
        observaciones: body.observaciones || "",
      },
      include: {
        cliente: true,
        membresia: true,
      },
    });

    return NextResponse.json(inscripcion, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Error al crear inscripción" },
      { status: 500 }
    );
  }
}
