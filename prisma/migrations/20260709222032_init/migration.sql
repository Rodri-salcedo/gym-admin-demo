-- CreateTable
CREATE TABLE "Cliente" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "codigoCliente" TEXT NOT NULL,
    "fotoUrl" TEXT NOT NULL DEFAULT '',
    "nombreCompleto" TEXT NOT NULL,
    "telefono" TEXT NOT NULL DEFAULT '',
    "whatsapp" TEXT NOT NULL DEFAULT '',
    "direccion" TEXT NOT NULL DEFAULT '',
    "fechaNacimiento" DATETIME,
    "dpi" TEXT NOT NULL DEFAULT '',
    "correo" TEXT NOT NULL DEFAULT '',
    "genero" TEXT NOT NULL DEFAULT '',
    "fechaRegistro" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estadoManual" TEXT NOT NULL DEFAULT 'Activo',
    "observaciones" TEXT NOT NULL DEFAULT '',
    "contactoEmergencia" TEXT NOT NULL DEFAULT '',
    "telefonoEmergencia" TEXT NOT NULL DEFAULT '',
    "coachId" INTEGER,
    CONSTRAINT "Cliente_coachId_fkey" FOREIGN KEY ("coachId") REFERENCES "Coach" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Membresia" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "duracionDias" INTEGER NOT NULL,
    "precio" REAL NOT NULL,
    "descripcion" TEXT NOT NULL DEFAULT '',
    "estado" TEXT NOT NULL DEFAULT 'Activo',
    "tipoMembresia" TEXT NOT NULL DEFAULT 'Mensual',
    "accesoActividades" TEXT NOT NULL DEFAULT 'Todas',
    "observaciones" TEXT NOT NULL DEFAULT ''
);

-- CreateTable
CREATE TABLE "Inscripcion" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "clienteId" INTEGER NOT NULL,
    "membresiaId" INTEGER NOT NULL,
    "fechaInicio" DATETIME NOT NULL,
    "fechaVencimiento" DATETIME NOT NULL,
    "precioBase" REAL NOT NULL,
    "descuento" REAL NOT NULL DEFAULT 0,
    "recargo" REAL NOT NULL DEFAULT 0,
    "totalPagar" REAL NOT NULL,
    "totalPagado" REAL NOT NULL DEFAULT 0,
    "saldoPendiente" REAL NOT NULL,
    "estadoPago" TEXT NOT NULL DEFAULT 'Pendiente',
    "estadoMembresia" TEXT NOT NULL DEFAULT 'Activa',
    "tipoMovimiento" TEXT NOT NULL DEFAULT 'Inscripcion',
    "usuarioRegistroId" INTEGER NOT NULL DEFAULT 1,
    "fechaHoraRegistro" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "observaciones" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "Inscripcion_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Inscripcion_membresiaId_fkey" FOREIGN KEY ("membresiaId") REFERENCES "Membresia" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Pago" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "clienteId" INTEGER NOT NULL,
    "inscripcionId" INTEGER NOT NULL,
    "fechaPago" DATETIME NOT NULL,
    "montoPagado" REAL NOT NULL,
    "metodoPago" TEXT NOT NULL DEFAULT 'Efectivo',
    "numeroComprobante" TEXT NOT NULL DEFAULT '',
    "fotoComprobanteUrl" TEXT NOT NULL DEFAULT '',
    "usuarioRegistroId" INTEGER NOT NULL DEFAULT 1,
    "observaciones" TEXT NOT NULL DEFAULT '',
    "fechaHoraRegistro" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Pago_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Pago_inscripcionId_fkey" FOREIGN KEY ("inscripcionId") REFERENCES "Inscripcion" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Coach" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "fotoUrl" TEXT NOT NULL DEFAULT '',
    "nombreCompleto" TEXT NOT NULL,
    "telefono" TEXT NOT NULL DEFAULT '',
    "whatsapp" TEXT NOT NULL DEFAULT '',
    "correo" TEXT NOT NULL DEFAULT '',
    "especialidad" TEXT NOT NULL DEFAULT '',
    "estado" TEXT NOT NULL DEFAULT 'Activo',
    "fechaIngreso" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "observaciones" TEXT NOT NULL DEFAULT ''
);

-- CreateTable
CREATE TABLE "Actividad" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombreActividad" TEXT NOT NULL,
    "coachId" INTEGER,
    "dias" TEXT NOT NULL DEFAULT '',
    "horaInicio" TEXT NOT NULL DEFAULT '',
    "horaFinalizacion" TEXT NOT NULL DEFAULT '',
    "cupoMaximo" INTEGER NOT NULL DEFAULT 0,
    "estado" TEXT NOT NULL DEFAULT 'Activo',
    "descripcion" TEXT NOT NULL DEFAULT '',
    "observaciones" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "Actividad_coachId_fkey" FOREIGN KEY ("coachId") REFERENCES "Coach" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Asistencia" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "clienteId" INTEGER NOT NULL,
    "actividadId" INTEGER,
    "fecha" DATETIME NOT NULL,
    "horaEntrada" TEXT NOT NULL DEFAULT '',
    "estadoMembresiaIngreso" TEXT NOT NULL DEFAULT '',
    "observaciones" TEXT NOT NULL DEFAULT '',
    CONSTRAINT "Asistencia_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Asistencia_actividadId_fkey" FOREIGN KEY ("actividadId") REFERENCES "Actividad" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Usuario" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombre" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "rol" TEXT NOT NULL DEFAULT 'Admin',
    "estado" TEXT NOT NULL DEFAULT 'Activo'
);

-- CreateTable
CREATE TABLE "Configuracion" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nombreGimnasio" TEXT NOT NULL DEFAULT 'Gym Admin Demo',
    "logoUrl" TEXT NOT NULL DEFAULT '',
    "telefono" TEXT NOT NULL DEFAULT '',
    "direccion" TEXT NOT NULL DEFAULT '',
    "colorPrincipal" TEXT NOT NULL DEFAULT '#1a1a2e',
    "diasPorVencer" INTEGER NOT NULL DEFAULT 5,
    "moneda" TEXT NOT NULL DEFAULT 'Q',
    "mensajeGeneralWhatsapp" TEXT NOT NULL DEFAULT '',
    "correoAdministrador" TEXT NOT NULL DEFAULT ''
);

-- CreateIndex
CREATE UNIQUE INDEX "Cliente_codigoCliente_key" ON "Cliente"("codigoCliente");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_correo_key" ON "Usuario"("correo");
