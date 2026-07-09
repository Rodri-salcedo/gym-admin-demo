import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idStr } = await params;
    const id = parseInt(idStr);
    const membresia = await prisma.membresia.findUnique({ where: { id } });

    if (!membresia) {
      return NextResponse.json(
        { error: "Membresía no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json(membresia);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al obtener membresía" },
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
    const membresia = await prisma.membresia.update({
      where: { id },
      data: body,
    });
    return NextResponse.json(membresia);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al actualizar membresía" },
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

    const inscripcionesCount = await prisma.inscripcion.count({
      where: { membresiaId: id },
    });

    if (inscripcionesCount > 0) {
      return NextResponse.json(
        { error: "No se puede eliminar la membresía porque tiene inscripciones asociadas" },
        { status: 409 }
      );
    }

    await prisma.membresia.delete({ where: { id } });
    return NextResponse.json({ message: "Membresía eliminada" });
  } catch (error) {
    return NextResponse.json(
      { error: "Error al eliminar membresía" },
      { status: 500 }
    );
  }
}
