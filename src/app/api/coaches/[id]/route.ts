import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idStr } = await params;
    const id = parseInt(idStr);
    const coach = await prisma.coach.findUnique({
      where: { id },
      include: {
        clientes: true,
        actividades: true,
      },
    });

    if (!coach) {
      return NextResponse.json(
        { error: "Coach no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(coach);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al obtener coach" },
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
    const coach = await prisma.coach.update({
      where: { id },
      data: body,
    });
    return NextResponse.json(coach);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al actualizar coach" },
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

    const clientesCount = await prisma.cliente.count({
      where: { coachId: id },
    });

    if (clientesCount > 0) {
      return NextResponse.json(
        {
          error:
            "No se puede eliminar el coach porque tiene clientes asignados",
        },
        { status: 409 }
      );
    }

    await prisma.coach.delete({ where: { id } });
    return NextResponse.json({ message: "Coach eliminado" });
  } catch (error) {
    return NextResponse.json(
      { error: "Error al eliminar coach" },
      { status: 500 }
    );
  }
}
