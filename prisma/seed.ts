import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Limpiar datos existentes
  await prisma.asistencia.deleteMany();
  await prisma.pago.deleteMany();
  await prisma.inscripcion.deleteMany();
  await prisma.actividad.deleteMany();
  await prisma.coach.deleteMany();
  await prisma.cliente.deleteMany();
  await prisma.membresia.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.configuracion.deleteMany();

  // Configuración
  await prisma.configuracion.create({
    data: {
      nombreGimnasio: "FitZone Gym",
      logoUrl: "",
      telefono: "50212345678",
      direccion: "6a Av. 1-27, Zona 10, Guatemala",
      colorPrincipal: "#f5c518",
      diasPorVencer: 5,
      moneda: "Q",
      mensajeGeneralWhatsapp: "Bienvenido a FitZone Gym. ¡A entrenar se ha dicho!",
      correoAdministrador: "admin@fitzone.gym",
    },
  });

  // Usuarios
  const admin = await prisma.usuario.create({
    data: { nombre: "Admin Sistema", correo: "admin@gym.com", rol: "Admin", estado: "Activo" },
  });
  const recepcion = await prisma.usuario.create({
    data: { nombre: "María García", correo: "recepcion@gym.com", rol: "Recepcionista", estado: "Activo" },
  });
  await prisma.usuario.create({
    data: { nombre: "Carlos López", correo: "entrenador@gym.com", rol: "Entrenador", estado: "Activo" },
  });

  // Coaches
  const coach1 = await prisma.coach.create({
    data: {
      nombreCompleto: "Pedro Ramírez",
      telefono: "50250001001",
      whatsapp: "50250001001",
      correo: "pedro@gym.com",
      especialidad: "Musculación y Powerlifting",
      estado: "Activo",
      fechaIngreso: new Date("2024-01-15"),
      observaciones: "Coach certificado ISSA",
    },
  });
  const coach2 = await prisma.coach.create({
    data: {
      nombreCompleto: "Ana Soto",
      telefono: "50250001002",
      whatsapp: "50250001002",
      correo: "ana@gym.com",
      especialidad: "Yoga y Flexibilidad",
      estado: "Activo",
      fechaIngreso: new Date("2024-03-01"),
    },
  });
  const coach3 = await prisma.coach.create({
    data: {
      nombreCompleto: "Luis Fernández",
      telefono: "50250001003",
      whatsapp: "50250001003",
      correo: "luis@gym.com",
      especialidad: "CrossFit y HIIT",
      estado: "Activo",
      fechaIngreso: new Date("2024-06-10"),
    },
  });
  const coach4 = await prisma.coach.create({
    data: {
      nombreCompleto: "Carmen Rivas",
      telefono: "50250001004",
      whatsapp: "50250001004",
      correo: "carmen@gym.com",
      especialidad: "Spinning y Cardio",
      estado: "Inactivo",
      fechaIngreso: new Date("2024-02-20"),
      observaciones: "De permiso por maternidad",
    },
  });

  // Actividades
  await prisma.actividad.create({
    data: {
      nombreActividad: "CrossFit Matutino",
      coachId: coach3.id,
      dias: "Lunes, Miércoles, Viernes",
      horaInicio: "06:00",
      horaFinalizacion: "07:00",
      cupoMaximo: 20,
      estado: "Activo",
      descripcion: "Entrenamiento HIIT de alta intensidad",
    },
  });
  await prisma.actividad.create({
    data: {
      nombreActividad: "Yoga Relax",
      coachId: coach2.id,
      dias: "Martes, Jueves",
      horaInicio: "18:00",
      horaFinalizacion: "19:00",
      cupoMaximo: 15,
      estado: "Activo",
      descripcion: "Yoga para todos los niveles",
    },
  });
  await prisma.actividad.create({
    data: {
      nombreActividad: "Musculación Guiada",
      coachId: coach1.id,
      dias: "Lunes a Viernes",
      horaInicio: "08:00",
      horaFinalizacion: "10:00",
      cupoMaximo: 10,
      estado: "Activo",
      descripcion: "Sesión guiada de pesas",
    },
  });
  await prisma.actividad.create({
    data: {
      nombreActividad: "Spinning Power",
      coachId: coach4.id,
      dias: "Lunes, Miércoles, Sábado",
      horaInicio: "07:00",
      horaFinalizacion: "08:00",
      cupoMaximo: 25,
      estado: "Activo",
      descripcion: "Clase intensiva de spinning",
    },
  });
  await prisma.actividad.create({
    data: {
      nombreActividad: "CrossFit Nocturno",
      coachId: coach3.id,
      dias: "Martes, Jueves",
      horaInicio: "19:00",
      horaFinalizacion: "20:00",
      cupoMaximo: 20,
      estado: "Activo",
      descripcion: "CrossFit para quienes trabajan de día",
    },
  });

  // Membresías
  const memDiaria = await prisma.membresia.create({
    data: {
      nombre: "Pase por Día", duracionDias: 1, precio: 35,
      descripcion: "Acceso por un día", estado: "Activo",
      tipoMembresia: "Por día", accesoActividades: "No incluye",
    },
  });
  const memSemanal = await prisma.membresia.create({
    data: {
      nombre: "Semanal", duracionDias: 7, precio: 150,
      descripcion: "Acceso por una semana", estado: "Activo",
      tipoMembresia: "Semanal", accesoActividades: "Todas",
    },
  });
  const memMensual = await prisma.membresia.create({
    data: {
      nombre: "Mensual Básico", duracionDias: 30, precio: 350,
      descripcion: "Acceso por un mes (sin actividades)", estado: "Activo",
      tipoMembresia: "Mensual", accesoActividades: "Ninguna",
    },
  });
  const memMensualFull = await prisma.membresia.create({
    data: {
      nombre: "Mensual Full", duracionDias: 30, precio: 500,
      descripcion: "Acceso completo por un mes + actividades", estado: "Activo",
      tipoMembresia: "Mensual", accesoActividades: "Todas",
    },
  });
  const memAnual = await prisma.membresia.create({
    data: {
      nombre: "Anual Premium", duracionDias: 365, precio: 4800,
      descripcion: "Acceso completo por 12 meses + actividades premium", estado: "Activo",
      tipoMembresia: "Anual", accesoActividades: "Todas",
    },
  });

  const hoy = new Date();
  const hace30 = new Date(hoy); hace30.setDate(hace30.getDate() - 30);
  const hace20 = new Date(hoy); hace20.setDate(hace20.getDate() - 20);
  const hace10 = new Date(hoy); hace10.setDate(hace10.getDate() - 10);
  const hace5 = new Date(hoy); hace5.setDate(hace5.getDate() - 5);
  const en3 = new Date(hoy); en3.setDate(en3.getDate() + 3);
  const en2 = new Date(hoy); en2.setDate(en2.getDate() + 2);
  const en25 = new Date(hoy); en25.setDate(en25.getDate() + 25);
  const en20 = new Date(hoy); en20.setDate(en20.getDate() + 20);

  const clientesData = [
    { codigo: "CLI1001", nombre: "Juan Pablo Méndez", tel: "50250002001", whats: "50250002001", dir: "12 calle 5-18, Zona 1", nac: new Date("1995-06-15"), dpi: "1234567890101", correo: "juan@gmail.com", gen: "Masculino", emergencia: "María Méndez", telEmer: "50255000001", coach: coach1.id },
    { codigo: "CLI1002", nombre: "Andrea Paiz", tel: "50250002002", whats: "50250002002", dir: "8a avenida 3-45, Zona 4", nac: new Date("1992-11-20"), dpi: "1234567890102", correo: "andrea@gmail.com", gen: "Femenino", emergencia: "Luis Paiz", telEmer: "50255000002", coach: coach2.id },
    { codigo: "CLI1003", nombre: "Roberto Castillo", tel: "50250002003", whats: "50250002003", dir: "3ra calle 2-10, Zona 10", nac: new Date("1988-03-08"), dpi: "1234567890103", correo: "roberto@outlook.com", gen: "Masculino", emergencia: "Sandra Castillo", telEmer: "50255000003", coach: coach3.id },
    { codigo: "CLI1004", nombre: "Gabriela Morales", tel: "50250002004", whats: "50250002004", dir: "7a avenida 10-12, Zona 9", nac: new Date("2000-09-25"), dpi: "1234567890104", correo: "gabriela@yahoo.com", gen: "Femenino", emergencia: "José Morales", telEmer: "50255000004", coach: null },
    { codigo: "CLI1005", nombre: "Fernando Herrera", tel: "50250002005", whats: "50250002005", dir: "15 calle 8-30, Zona 3", nac: new Date("1990-12-01"), dpi: "1234567890105", correo: "fernando@gmail.com", gen: "Masculino", emergencia: "Rosa Herrera", telEmer: "50255000005", coach: coach1.id },
    { codigo: "CLI1006", nombre: "María del Rosario Juárez", tel: "50250002006", whats: "50250002006", dir: "2da avenida 6-22, Zona 7", nac: new Date("1997-07-14"), dpi: "1234567890106", correo: "maria@juarez.com", gen: "Femenino", emergencia: "Carlos Juárez", telEmer: "50255000006", coach: coach2.id },
    { codigo: "CLI1007", nombre: "Erick Domínguez", tel: "50250002007", whats: "50250002007", dir: "20 calle 1-50, Zona 5", nac: new Date("1985-04-30"), dpi: "1234567890107", correo: "erick.dom@correo.com", gen: "Masculino", emergencia: "Lilian Domínguez", telEmer: "50255000007", coach: null },
    { codigo: "CLI1008", nombre: "Sofía Rodríguez", tel: "50250002008", whats: "50250002008", dir: "10 avenida 4-60, Zona 2", nac: new Date("2002-01-10"), dpi: "1234567890108", correo: "sofia.rod@gmail.com", gen: "Femenino", emergencia: "Mario Rodríguez", telEmer: "50255000008", coach: coach2.id },
    { codigo: "CLI1009", nombre: "Diego Estrada", tel: "50250002009", whats: "50250002009", dir: "5ta calle 12-15, Zona 8", nac: new Date("1993-08-22"), dpi: "1234567890109", correo: "diego@estrada.com", gen: "Masculino", emergencia: "Laura Estrada", telEmer: "50255000009", coach: coach3.id },
    { codigo: "CLI1010", nombre: "Valentina de León", tel: "50250002010", whats: "50250002010", dir: "1ra avenida 15-25, Zona 6", nac: new Date("1998-05-05"), dpi: "1234567890110", correo: "vale@deleon.com", gen: "Femenino", emergencia: "Pedro de León", telEmer: "50255000010", coach: null },
  ];

  const clientes: { id: number; idx: number }[] = [];
  for (const c of clientesData) {
    const cliente = await prisma.cliente.create({
      data: {
        codigoCliente: c.codigo, nombreCompleto: c.nombre,
        telefono: c.tel, whatsapp: c.whats, direccion: c.dir,
        fechaNacimiento: c.nac, dpi: c.dpi, correo: c.correo,
        genero: c.gen, fechaRegistro: hace30, estadoManual: "Activo",
        contactoEmergencia: c.emergencia, telefonoEmergencia: c.telEmer,
        coachId: c.coach,
      },
    });
    clientes.push({ id: cliente.id, idx: clientes.length });
  }

  // Helper para obtener id de cliente por índice (0-based)
  const c = (i: number) => clientes[i].id;

  // Inscripciones
  // Cliente 1 (idx 0): Activa, pagada
  const ins1 = await prisma.inscripcion.create({
    data: {
      clienteId: c(0), membresiaId: memMensual.id,
      fechaInicio: new Date(hoy.getFullYear(), hoy.getMonth(), 1), fechaVencimiento: en25,
      precioBase: 350, descuento: 0, recargo: 0, totalPagar: 350, totalPagado: 350,
      saldoPendiente: 0, estadoPago: "Pagado", estadoMembresia: "Activa", tipoMovimiento: "Inscripcion",
    },
  });
  // Cliente 2: Activa, parcial
  const ins2 = await prisma.inscripcion.create({
    data: {
      clienteId: c(1), membresiaId: memMensualFull.id,
      fechaInicio: hace10, fechaVencimiento: en20,
      precioBase: 500, descuento: 0, recargo: 0, totalPagar: 500, totalPagado: 200,
      saldoPendiente: 300, estadoPago: "Parcial", estadoMembresia: "Por vencer", tipoMovimiento: "Inscripcion",
    },
  });
  // Cliente 3: Vencida, pagada
  const ins3 = await prisma.inscripcion.create({
    data: {
      clienteId: c(2), membresiaId: memMensual.id,
      fechaInicio: hace30, fechaVencimiento: hace5,
      precioBase: 350, descuento: 0, recargo: 0, totalPagar: 350, totalPagado: 350,
      saldoPendiente: 0, estadoPago: "Pagado", estadoMembresia: "Vencida", tipoMovimiento: "Inscripcion",
    },
  });
  // Cliente 4: Por vencer, pagada
  const ins4 = await prisma.inscripcion.create({
    data: {
      clienteId: c(3), membresiaId: memMensualFull.id,
      fechaInicio: hace20, fechaVencimiento: en3,
      precioBase: 500, descuento: 0, recargo: 0, totalPagar: 500, totalPagado: 500,
      saldoPendiente: 0, estadoPago: "Pagado", estadoMembresia: "Por vencer", tipoMovimiento: "Inscripcion",
    },
  });
  // Cliente 5: Activa anual pagada
  const ins5 = await prisma.inscripcion.create({
    data: {
      clienteId: c(4), membresiaId: memAnual.id,
      fechaInicio: hace10, fechaVencimiento: new Date(hoy.getFullYear() + 1, hoy.getMonth(), hoy.getDate()),
      precioBase: 4800, descuento: 300, recargo: 0, totalPagar: 4500, totalPagado: 4500,
      saldoPendiente: 0, estadoPago: "Pagado", estadoMembresia: "Activa", tipoMovimiento: "Inscripcion",
    },
  });
  // Cliente 6: Activa semanal (por vencer pronto)
  const ins6 = await prisma.inscripcion.create({
    data: {
      clienteId: c(5), membresiaId: memSemanal.id,
      fechaInicio: hace5, fechaVencimiento: en2,
      precioBase: 150, descuento: 0, recargo: 0, totalPagar: 150, totalPagado: 150,
      saldoPendiente: 0, estadoPago: "Pagado", estadoMembresia: "Por vencer", tipoMovimiento: "Inscripcion",
    },
  });
  // Cliente 7: Vencida con deuda
  const ins7 = await prisma.inscripcion.create({
    data: {
      clienteId: c(6), membresiaId: memMensual.id,
      fechaInicio: hace30, fechaVencimiento: hace30,
      precioBase: 350, descuento: 0, recargo: 50, totalPagar: 400, totalPagado: 100,
      saldoPendiente: 300, estadoPago: "Parcial", estadoMembresia: "Vencida", tipoMovimiento: "Inscripcion",
    },
  });
  // Cliente 8: Activa Full
  const ins8 = await prisma.inscripcion.create({
    data: {
      clienteId: c(7), membresiaId: memMensualFull.id,
      fechaInicio: new Date(hoy.getFullYear(), hoy.getMonth(), 5), fechaVencimiento: en25,
      precioBase: 500, descuento: 50, recargo: 0, totalPagar: 450, totalPagado: 450,
      saldoPendiente: 0, estadoPago: "Pagado", estadoMembresia: "Activa", tipoMovimiento: "Inscripcion",
    },
  });
  // Cliente 9: Renovación reciente
  const ins9 = await prisma.inscripcion.create({
    data: {
      clienteId: c(8), membresiaId: memMensual.id,
      fechaInicio: hoy, fechaVencimiento: new Date(hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate()),
      precioBase: 350, descuento: 0, recargo: 0, totalPagar: 350, totalPagado: 350,
      saldoPendiente: 0, estadoPago: "Pagado", estadoMembresia: "Activa", tipoMovimiento: "Renovacion",
    },
  });
  // Cliente 10: Por vencer con deuda
  await prisma.inscripcion.create({
    data: {
      clienteId: c(9), membresiaId: memMensual.id,
      fechaInicio: hace20, fechaVencimiento: en3,
      precioBase: 350, descuento: 0, recargo: 50, totalPagar: 400, totalPagado: 0,
      saldoPendiente: 400, estadoPago: "Pendiente", estadoMembresia: "Por vencer", tipoMovimiento: "Inscripcion",
    },
  });

  // Pagos
  const pagosData = [
    { clienteIdx: 0, ins: ins1.id, fecha: hace20, monto: 350, metodo: "Efectivo", comprobante: "FAC-001", obs: "Pago de membresía mensual" },
    { clienteIdx: 1, ins: ins2.id, fecha: hace10, monto: 200, metodo: "Tarjeta", comprobante: "FAC-002", obs: "Pago parcial" },
    { clienteIdx: 4, ins: ins5.id, fecha: hace10, monto: 1500, metodo: "Transferencia", comprobante: "FAC-003", obs: "Primer pago anual" },
    { clienteIdx: 4, ins: ins5.id, fecha: hace5, monto: 1500, metodo: "Efectivo", comprobante: "FAC-004", obs: "Segundo pago anual" },
    { clienteIdx: 4, ins: ins5.id, fecha: hoy, monto: 1500, metodo: "Tarjeta", comprobante: "FAC-005", obs: "Tercer pago anual" },
    { clienteIdx: 0, ins: ins1.id, fecha: hoy, monto: 350, metodo: "Efectivo", comprobante: "FAC-006", obs: "Pago del día" },
    { clienteIdx: 7, ins: ins8.id, fecha: hoy, monto: 450, metodo: "Tarjeta", comprobante: "FAC-007", obs: "Pago del día" },
    { clienteIdx: 8, ins: ins9.id, fecha: hoy, monto: 350, metodo: "Efectivo", comprobante: "FAC-008", obs: "Pago del día" },
    { clienteIdx: 2, ins: ins3.id, fecha: hace30, monto: 350, metodo: "Efectivo", comprobante: "FAC-009", obs: "Pago completo" },
    { clienteIdx: 3, ins: ins4.id, fecha: hace20, monto: 500, metodo: "Tarjeta", comprobante: "FAC-010", obs: "Pago completo" },
    { clienteIdx: 5, ins: ins6.id, fecha: hace5, monto: 150, metodo: "Efectivo", comprobante: "FAC-011", obs: "Pago semanal" },
    { clienteIdx: 6, ins: ins7.id, fecha: hace30, monto: 100, metodo: "Efectivo", comprobante: "FAC-012", obs: "Pago parcial inicial" },
  ];

  for (const p of pagosData) {
    await prisma.pago.create({
      data: {
        clienteId: c(p.clienteIdx), inscripcionId: p.ins,
        fechaPago: p.fecha, montoPagado: p.monto, metodoPago: p.metodo,
        numeroComprobante: p.comprobante, usuarioRegistroId: p.clienteIdx % 2 === 0 ? admin.id : recepcion.id,
        observaciones: p.obs,
      },
    });
  }

  console.log("✅ Seed completado exitosamente");
  console.log(`  - 1 Configuración`);
  console.log(`  - 3 Usuarios`);
  console.log(`  - 10 Clientes`);
  console.log(`  - 5 Membresías`);
  console.log(`  - 4 Coaches`);
  console.log(`  - 5 Actividades`);
  console.log(`  - 10 Inscripciones`);
  console.log(`  - ${pagosData.length} Pagos`);
}

main()
  .catch((e) => {
    console.error("Error en seed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
