import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idStr } = await params;
    const id = parseInt(idStr);
    const inscripcion = await prisma.inscripcion.findUnique({
      where: { id },
      include: {
        cliente: true,
        membresia: true,
        pagos: true,
      },
    });

    if (!inscripcion) {
      return NextResponse.json(
        { error: "Inscripción no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json(inscripcion);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al obtener inscripción" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idStr } = await params;
    const id = parseInt(idStr);
    const body = await request.json();

    const existing = await prisma.inscripcion.findUnique({
      where: { id },
      include: { membresia: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Inscripción no encontrada" },
        { status: 404 }
      );
    }

    const fechaInicio = body.fechaInicio
      ? new Date(body.fechaInicio)
      : existing.fechaInicio;
    const membresiaId = body.membresiaId || existing.membresiaId;

    const membresia = await prisma.membresia.findUnique({
      where: { id: membresiaId },
    });

    if (!membresia) {
      return NextResponse.json(
        { error: "Membresía no encontrada" },
        { status: 404 }
      );
    }

    const fechaVencimiento = new Date(fechaInicio);
    fechaVencimiento.setDate(fechaVencimiento.getDate() + membresia.duracionDias);

    const precioBase = body.precioBase ?? existing.precioBase;
    const descuento = body.descuento ?? existing.descuento;
    const recargo = body.recargo ?? existing.recargo;
    const totalPagar = precioBase - descuento + recargo;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const vencimientoDate = new Date(fechaVencimiento);
    vencimientoDate.setHours(0, 0, 0, 0);

    const diffDays = Math.ceil(
      (vencimientoDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    let estadoMembresia = "Vencida";
    if (vencimientoDate >= today) {
      estadoMembresia = diffDays <= 5 ? "Por vencer" : "Activa";
    }

    const totalPagado = body.totalPagado ?? existing.totalPagado;
    const saldoPendiente = totalPagar - totalPagado;

    let estadoPago = "Pendiente";
    if (saldoPendiente <= 0) {
      estadoPago = "Pagado";
    } else if (totalPagado > 0) {
      estadoPago = "Parcial";
    }

    const inscripcion = await prisma.inscripcion.update({
      where: { id },
      data: {
        clienteId: body.clienteId ?? existing.clienteId,
        membresiaId,
        fechaInicio,
        fechaVencimiento,
        precioBase,
        descuento,
        recargo,
        totalPagar,
        totalPagado,
        saldoPendiente,
        estadoPago,
        estadoMembresia,
        tipoMovimiento: body.tipoMovimiento ?? existing.tipoMovimiento,
        observaciones: body.observaciones ?? existing.observaciones,
      },
      include: {
        cliente: true,
        membresia: true,
        pagos: true,
      },
    });

    return NextResponse.json(inscripcion);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al actualizar inscripción" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idStr } = await params;
    const id = parseInt(idStr);

    const pagosCount = await prisma.pago.count({
      where: { inscripcionId: id },
    });

    if (pagosCount > 0) {
      return NextResponse.json(
        {
          error:
            "No se puede eliminar la inscripción porque tiene pagos asociados",
        },
        { status: 409 }
      );
    }

    await prisma.inscripcion.delete({ where: { id } });
    return NextResponse.json({ message: "Inscripción eliminada" });
  } catch (error) {
    return NextResponse.json(
      { error: "Error al eliminar inscripción" },
      { status: 500 }
    );
  }
}
