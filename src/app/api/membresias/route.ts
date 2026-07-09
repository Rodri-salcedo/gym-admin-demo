import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const membresias = await prisma.membresia.findMany({
      orderBy: { nombre: "asc" },
    });
    return NextResponse.json(membresias);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al obtener membresías" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const membresia = await prisma.membresia.create({ data: body });
    return NextResponse.json(membresia, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Error al crear membresía" },
      { status: 500 }
    );
  }
}
