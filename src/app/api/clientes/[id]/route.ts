import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idStr } = await params;
    const id = parseInt(idStr);
    const cliente = await prisma.cliente.findUnique({
      where: { id },
      include: {
        inscripciones: {
          include: {
            membresia: true,
            pagos: true,
          },
          orderBy: { fechaInicio: "desc" },
        },
        asistencias: {
          orderBy: { fecha: "desc" },
          take: 1,
        },
      },
    });

    if (!cliente) {
      return NextResponse.json(
        { error: "Cliente no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(cliente);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al obtener cliente" },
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

    const cliente = await prisma.cliente.update({
      where: { id },
      data: {
        ...body,
        fechaNacimiento: body.fechaNacimiento
          ? new Date(body.fechaNacimiento)
          : undefined,
      },
    });

    return NextResponse.json(cliente);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al actualizar cliente" },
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
    await prisma.cliente.delete({ where: { id } });
    return NextResponse.json({ message: "Cliente eliminado" });
  } catch (error) {
    return NextResponse.json(
      { error: "Error al eliminar cliente" },
      { status: 500 }
    );
  }
}
