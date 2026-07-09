import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const coaches = await prisma.coach.findMany({
      orderBy: { nombreCompleto: "asc" },
    });
    return NextResponse.json(coaches);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al obtener coaches" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const coach = await prisma.coach.create({ data: body });
    return NextResponse.json(coach, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Error al crear coach" },
      { status: 500 }
    );
  }
}
