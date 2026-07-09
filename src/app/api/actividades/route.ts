import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const actividades = await prisma.actividad.findMany({
      include: {
        coach: true,
      },
      orderBy: { nombreActividad: "asc" },
    });
    return NextResponse.json(actividades);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al obtener actividades" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const actividad = await prisma.actividad.create({
      data: body,
      include: {
        coach: true,
      },
    });
    return NextResponse.json(actividad, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Error al crear actividad" },
      { status: 500 }
    );
  }
}
