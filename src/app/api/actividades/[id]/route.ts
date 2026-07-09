import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idStr } = await params;
    const id = parseInt(idStr);
    const actividad = await prisma.actividad.findUnique({
      where: { id },
      include: { coach: true },
    });

    if (!actividad) {
      return NextResponse.json(
        { error: "Actividad no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json(actividad);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al obtener actividad" },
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
    const actividad = await prisma.actividad.update({
      where: { id },
      data: body,
      include: { coach: true },
    });
    return NextResponse.json(actividad);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al actualizar actividad" },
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
    await prisma.actividad.delete({ where: { id } });
    return NextResponse.json({ message: "Actividad eliminada" });
  } catch (error) {
    return NextResponse.json(
      { error: "Error al eliminar actividad" },
      { status: 500 }
    );
  }
}
