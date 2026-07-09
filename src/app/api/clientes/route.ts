import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") || "";

    const where = q
      ? {
          OR: [
            { nombreCompleto: { contains: q } },
            { codigoCliente: { contains: q } },
            { telefono: { contains: q } },
            { dpi: { contains: q } },
            { correo: { contains: q } },
          ],
        }
      : {};

    const clientes = await prisma.cliente.findMany({
      where,
      include: {
        inscripciones: {
          orderBy: { fechaInicio: "desc" },
          take: 1,
        },
      },
      orderBy: { fechaRegistro: "desc" },
    });

    return NextResponse.json(clientes);
  } catch (error) {
    return NextResponse.json(
      { error: "Error al obtener clientes" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const lastCliente = await prisma.cliente.findFirst({
      orderBy: { id: "desc" },
    });

    const lastNumber = lastCliente
      ? parseInt(lastCliente.codigoCliente.slice(3), 10)
      : 0;
    const newNumber = lastNumber + 1;
    const codigoCliente = `CLI${String(newNumber).padStart(4, "0")}`;

    const cliente = await prisma.cliente.create({
      data: {
        ...body,
        codigoCliente,
        fechaNacimiento: body.fechaNacimiento
          ? new Date(body.fechaNacimiento)
          : undefined,
      },
    });

    return NextResponse.json(cliente, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Error al crear cliente" },
      { status: 500 }
    );
  }
}
