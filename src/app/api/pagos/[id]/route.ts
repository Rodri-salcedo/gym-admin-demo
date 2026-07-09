import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: idStr } = await params;
    const id = parseInt(idStr);
    const pago = await prisma.pago.findUnique({
      where: { id },
      include: {
        cliente: true,
        inscripcion: true,
      },
    });

    if (!pago) {
      return NextResponse.json(
        { error: "Pago no encontrado" },
        { status: 404 }
      );
    }

    return NextResponse.json(pago);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al obtener pago" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  return NextResponse.json(
    { error: "No se puede eliminar pagos históricos" },
    { status: 403 }
  );
}
