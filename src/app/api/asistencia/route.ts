import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const fecha = searchParams.get("fecha");
    const clienteId = searchParams.get("clienteId");
    const actividadId = searchParams.get("actividadId");

    const where: Record<string, unknown> = {};
    if (clienteId) where.clienteId = parseInt(clienteId);
    if (actividadId) where.actividadId = parseInt(actividadId);
    if (fecha) {
      const date = new Date(fecha);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      where.fecha = {
        gte: date,
        lt: nextDate,
      };
    }

    const asistencias = await prisma.asistencia.findMany({
      where,
      include: {
        cliente: true,
        actividad: true,
      },
      orderBy: { fecha: "desc" },
    });

    return NextResponse.json(asistencias);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al obtener asistencias" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const inscripcionActiva = await prisma.inscripcion.findFirst({
      where: {
        clienteId: body.clienteId,
        estadoMembresia: "Activa",
        saldoPendiente: 0,
      },
    });

    if (!inscripcionActiva) {
      return NextResponse.json(
        {
          error:
            "El cliente no tiene una membresía activa o tiene saldo pendiente",
        },
        { status: 400 }
      );
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const asistencia = await prisma.asistencia.create({
      data: {
        clienteId: body.clienteId,
        actividadId: body.actividadId || null,
        fecha: today,
        horaEntrada: body.horaEntrada || "",
        estadoMembresiaIngreso: inscripcionActiva.estadoMembresia,
        observaciones: body.observaciones || "",
      },
      include: {
        cliente: true,
        actividad: true,
      },
    });

    return NextResponse.json(asistencia, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Error al registrar asistencia" },
      { status: 500 }
    );
  }
}
