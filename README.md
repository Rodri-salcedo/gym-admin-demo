# Gym Admin Demo

Sistema de administración para gimnasio desarrollado con Next.js, TypeScript, Tailwind CSS y Prisma ORM con SQLite.

## Stack

- **Frontend:** Next.js 16 + TypeScript + Tailwind CSS
- **Backend:** API Routes de Next.js
- **ORM:** Prisma 6
- **Base de datos:** SQLite
- **Lenguaje:** TypeScript

## Módulos

| Módulo | Descripción |
|--------|-------------|
| Dashboard | Panel principal con tarjetas KPI |
| Clientes | CRUD de clientes con búsqueda |
| Membresías | CRUD de planes de membresía |
| Inscripciones/Renovaciones | Inscribir y renovar membresías |
| Pagos | Registrar pagos completos y parciales |
| Cuentas por cobrar | Clientes con saldo pendiente |
| Próximos a vencer | Clientes con membresía próxima a expirar |
| Vencidos | Clientes con membresía vencida |
| Coaches | CRUD de instructores |
| Actividades | CRUD de clases y actividades |
| Asistencia | Registro de entrada con validación de membresía activa |
| Reportes | Reportes de ingresos por día, mes, método y membresía |
| Configuración | Configuración general del sistema |

## Modelo de datos

- **Cliente** — Datos personales, coach asignado
- **Membresia** — Planes con duración, precio y tipo
- **Inscripcion** — Historial de membresías por cliente, precio histórico, saldo
- **Pago** — Pagos vinculados a inscripciones
- **Coach** — Instructores
- **Actividad** — Clases grupales con coach asignado
- **Asistencia** — Registro diario de entrada (solo con membresía activa)
- **Usuario** — Usuarios del sistema
- **Configuracion** — Configuración general

## Instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/jrrodriguezc/gym-admin-demo.git
cd gym-admin-demo

# 2. Instalar dependencias
npm install

# 3. Ejecutar migración de Prisma (crea la base de datos SQLite)
npx prisma migrate dev --name init

# 4. Poblar la base de datos con datos de prueba
npm run seed

# 5. Iniciar servidor de desarrollo
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

## Comandos útiles

| Comando | Descripción |
|---------|-------------|
| `npm run dev` | Iniciar servidor de desarrollo |
| `npm run build` | Compilar para producción |
| `npm run seed` | Poblar base de datos con datos de prueba |
| `npx prisma studio` | Abrir interfaz gráfica de Prisma para ver datos |

## Datos de prueba

El seed incluye:
- 10 clientes (activos, vencidos, por vencer, con saldo pendiente)
- 5 membresías (desde pase diario hasta anual)
- 4 coaches
- 5 actividades
- 10 inscripciones
- 12 pagos

## Reglas de negocio

- Una membresía está **activa** si la fecha de vencimiento >= hoy y saldo pendiente = 0
- Una membresía está **por vencer** si faltan 5 días o menos para vencer
- Una membresía está **vencida** si la fecha de vencimiento < hoy
- Una **cuenta por cobrar** existe si el saldo pendiente > 0
- Un pago **no puede ser mayor** al saldo pendiente de la inscripción
- Las renovaciones crean un nuevo registro en Inscripciones
- No se puede borrar información histórica de pagos
- El precio histórico se guarda en precioBase al momento de inscribir
- La asistencia solo se registra si el cliente tiene membresía activa y saldo cero

## Funcionalidades de WhatsApp

Botones de WhatsApp con mensajes automáticos para:
- Recordatorio de membresía próxima a vencer
- Aviso de membresía vencida
- Notificación de saldo pendiente
- Agradecimiento por pago
