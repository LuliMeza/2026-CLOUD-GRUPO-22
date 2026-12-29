-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('ALUMNO', 'JEFE_DEPARTAMENTO', 'ADMINISTRADOR');

-- CreateEnum
CREATE TYPE "Turno" AS ENUM ('MANANA', 'TARDE', 'NOCHE');

-- CreateEnum
CREATE TYPE "Cuatrimestre" AS ENUM ('PRIMERO', 'SEGUNDO', 'ANUAL');

-- CreateEnum
CREATE TYPE "EstadoCursada" AS ENUM ('EN_CURSO', 'FINALIZADA');

-- CreateEnum
CREATE TYPE "DiaSemana" AS ENUM ('LUNES', 'MARTES', 'MIERCOLES', 'JUEVES', 'VIERNES', 'SABADO');

-- CreateEnum
CREATE TYPE "RolDocente" AS ENUM ('A_CARGO', 'JTP', 'AYUDANTE');

-- CreateEnum
CREATE TYPE "EstadoExperiencia" AS ENUM ('PUBLICADA', 'OCULTA');

-- CreateEnum
CREATE TYPE "TipoResumen" AS ENUM ('PDF', 'FOTO', 'DOCUMENTO', 'LINK');

-- CreateEnum
CREATE TYPE "EstadoResumen" AS ENUM ('EN_REVISION', 'PUBLICADO', 'NO_PUBLICADO');

-- CreateEnum
CREATE TYPE "TipoReporte" AS ENUM ('EXPERIENCIA', 'RESUMEN');

-- CreateEnum
CREATE TYPE "EstadoReporte" AS ENUM ('PENDIENTE', 'RESUELTO', 'DESCARTADO');

-- CreateEnum
CREATE TYPE "TipoNotificacion" AS ENUM ('REPORTE_NUEVO', 'RESUMEN_PARA_REVISAR', 'EXPERIENCIA_OCULTA', 'RESUMEN_NO_PUBLICADO');

-- CreateTable
CREATE TABLE "usuarios" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "rol" "Rol" NOT NULL DEFAULT 'ALUMNO',
    "nombre" TEXT,
    "apellido" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "email_verificado" BOOLEAN NOT NULL DEFAULT false,
    "otp_code_hash" TEXT,
    "otp_expires_at" TIMESTAMPTZ(3),
    "otp_attempts" INTEGER NOT NULL DEFAULT 0,
    "login_intentos_fallidos" INTEGER NOT NULL DEFAULT 0,
    "login_bloqueado_hasta" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "usuarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "departamentos" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "departamentos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuarios_departamentos" (
    "usuario_id" TEXT NOT NULL,
    "departamento_id" TEXT NOT NULL,

    CONSTRAINT "usuarios_departamentos_pkey" PRIMARY KEY ("usuario_id","departamento_id")
);

-- CreateTable
CREATE TABLE "carreras" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "sigla" TEXT,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "carreras_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "materias" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "carrera_id" TEXT NOT NULL,
    "anio" SMALLINT NOT NULL,
    "departamento_id" TEXT NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "materias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "comisiones" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "carrera_id" TEXT NOT NULL,
    "anio" SMALLINT NOT NULL,
    "turno" "Turno" NOT NULL,

    CONSTRAINT "comisiones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "docentes" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "apellido" TEXT NOT NULL,
    "email" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "docentes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cursadas" (
    "id" TEXT NOT NULL,
    "materia_id" TEXT NOT NULL,
    "comision_id" TEXT NOT NULL,
    "ciclo_lectivo" INTEGER NOT NULL,
    "cuatrimestre" "Cuatrimestre" NOT NULL,
    "estado" "EstadoCursada" NOT NULL DEFAULT 'EN_CURSO',

    CONSTRAINT "cursadas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "horarios_cursada" (
    "id" TEXT NOT NULL,
    "cursada_id" TEXT NOT NULL,
    "dia" "DiaSemana" NOT NULL,
    "hora_desde" VARCHAR(5) NOT NULL,
    "hora_hasta" VARCHAR(5) NOT NULL,

    CONSTRAINT "horarios_cursada_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cursadas_docentes" (
    "cursada_id" TEXT NOT NULL,
    "docente_id" TEXT NOT NULL,
    "rol" "RolDocente" NOT NULL,

    CONSTRAINT "cursadas_docentes_pkey" PRIMARY KEY ("cursada_id","docente_id")
);

-- CreateTable
CREATE TABLE "experiencias" (
    "id" TEXT NOT NULL,
    "cursada_id" TEXT NOT NULL,
    "autor_id" TEXT NOT NULL,
    "puntaje_general" SMALLINT NOT NULL,
    "dificultad" SMALLINT,
    "carga" SMALLINT,
    "claridad" SMALLINT,
    "examenes_justos" SMALLINT,
    "presentaciones" SMALLINT,
    "texto" TEXT,
    "anonima" BOOLEAN NOT NULL DEFAULT true,
    "estado" "EstadoExperiencia" NOT NULL DEFAULT 'PUBLICADA',
    "motivo_moderacion" TEXT,
    "mensaje_moderacion" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "experiencias_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "resumenes" (
    "id" TEXT NOT NULL,
    "materia_id" TEXT NOT NULL,
    "autor_id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "tipo" "TipoResumen" NOT NULL,
    "url" TEXT,
    "clave_archivo" TEXT,
    "tamano_bytes" INTEGER,
    "ciclo_lectivo" INTEGER,
    "docente_id" TEXT,
    "anonimo" BOOLEAN NOT NULL DEFAULT true,
    "descargas" INTEGER NOT NULL DEFAULT 0,
    "estado" "EstadoResumen" NOT NULL DEFAULT 'EN_REVISION',
    "motivo_moderacion" TEXT,
    "mensaje_moderacion" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "resumenes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reportes" (
    "id" TEXT NOT NULL,
    "autor_id" TEXT NOT NULL,
    "tipo" "TipoReporte" NOT NULL,
    "experiencia_id" TEXT,
    "resumen_id" TEXT,
    "motivo" TEXT NOT NULL,
    "estado" "EstadoReporte" NOT NULL DEFAULT 'PENDIENTE',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "reportes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notificaciones" (
    "id" TEXT NOT NULL,
    "usuario_id" TEXT NOT NULL,
    "tipo" "TipoNotificacion" NOT NULL,
    "mensaje" TEXT NOT NULL,
    "leida" BOOLEAN NOT NULL DEFAULT false,
    "fecha" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notificaciones_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "usuarios_email_key" ON "usuarios"("email");

-- CreateIndex
CREATE INDEX "usuarios_rol_idx" ON "usuarios"("rol");

-- CreateIndex
CREATE UNIQUE INDEX "departamentos_nombre_key" ON "departamentos"("nombre");

-- CreateIndex
CREATE INDEX "usuarios_departamentos_departamento_id_idx" ON "usuarios_departamentos"("departamento_id");

-- CreateIndex
CREATE UNIQUE INDEX "carreras_nombre_key" ON "carreras"("nombre");

-- CreateIndex
CREATE INDEX "materias_departamento_id_idx" ON "materias"("departamento_id");

-- CreateIndex
CREATE UNIQUE INDEX "materias_carrera_id_nombre_key" ON "materias"("carrera_id", "nombre");

-- CreateIndex
CREATE UNIQUE INDEX "comisiones_carrera_id_nombre_key" ON "comisiones"("carrera_id", "nombre");

-- CreateIndex
CREATE INDEX "docentes_apellido_nombre_idx" ON "docentes"("apellido", "nombre");

-- CreateIndex
CREATE INDEX "cursadas_comision_id_idx" ON "cursadas"("comision_id");

-- CreateIndex
CREATE UNIQUE INDEX "cursadas_materia_id_comision_id_ciclo_lectivo_cuatrimestre_key" ON "cursadas"("materia_id", "comision_id", "ciclo_lectivo", "cuatrimestre");

-- CreateIndex
CREATE UNIQUE INDEX "horarios_cursada_cursada_id_dia_hora_desde_key" ON "horarios_cursada"("cursada_id", "dia", "hora_desde");

-- CreateIndex
CREATE INDEX "cursadas_docentes_docente_id_idx" ON "cursadas_docentes"("docente_id");

-- CreateIndex
CREATE INDEX "experiencias_cursada_id_estado_idx" ON "experiencias"("cursada_id", "estado");

-- CreateIndex
CREATE UNIQUE INDEX "experiencias_autor_id_cursada_id_key" ON "experiencias"("autor_id", "cursada_id");

-- CreateIndex
CREATE INDEX "resumenes_materia_id_estado_idx" ON "resumenes"("materia_id", "estado");

-- CreateIndex
CREATE INDEX "resumenes_estado_created_at_idx" ON "resumenes"("estado", "created_at");

-- CreateIndex
CREATE INDEX "resumenes_autor_id_idx" ON "resumenes"("autor_id");

-- CreateIndex
CREATE INDEX "resumenes_docente_id_idx" ON "resumenes"("docente_id");

-- CreateIndex
CREATE INDEX "reportes_experiencia_id_idx" ON "reportes"("experiencia_id");

-- CreateIndex
CREATE INDEX "reportes_resumen_id_idx" ON "reportes"("resumen_id");

-- CreateIndex
CREATE INDEX "reportes_estado_created_at_idx" ON "reportes"("estado", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "reportes_autor_id_experiencia_id_key" ON "reportes"("autor_id", "experiencia_id");

-- CreateIndex
CREATE UNIQUE INDEX "reportes_autor_id_resumen_id_key" ON "reportes"("autor_id", "resumen_id");

-- CreateIndex
CREATE INDEX "notificaciones_usuario_id_leida_fecha_idx" ON "notificaciones"("usuario_id", "leida", "fecha");

-- AddForeignKey
ALTER TABLE "usuarios_departamentos" ADD CONSTRAINT "usuarios_departamentos_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuarios_departamentos" ADD CONSTRAINT "usuarios_departamentos_departamento_id_fkey" FOREIGN KEY ("departamento_id") REFERENCES "departamentos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materias" ADD CONSTRAINT "materias_carrera_id_fkey" FOREIGN KEY ("carrera_id") REFERENCES "carreras"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materias" ADD CONSTRAINT "materias_departamento_id_fkey" FOREIGN KEY ("departamento_id") REFERENCES "departamentos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "comisiones" ADD CONSTRAINT "comisiones_carrera_id_fkey" FOREIGN KEY ("carrera_id") REFERENCES "carreras"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cursadas" ADD CONSTRAINT "cursadas_materia_id_fkey" FOREIGN KEY ("materia_id") REFERENCES "materias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cursadas" ADD CONSTRAINT "cursadas_comision_id_fkey" FOREIGN KEY ("comision_id") REFERENCES "comisiones"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "horarios_cursada" ADD CONSTRAINT "horarios_cursada_cursada_id_fkey" FOREIGN KEY ("cursada_id") REFERENCES "cursadas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cursadas_docentes" ADD CONSTRAINT "cursadas_docentes_cursada_id_fkey" FOREIGN KEY ("cursada_id") REFERENCES "cursadas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cursadas_docentes" ADD CONSTRAINT "cursadas_docentes_docente_id_fkey" FOREIGN KEY ("docente_id") REFERENCES "docentes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experiencias" ADD CONSTRAINT "experiencias_cursada_id_fkey" FOREIGN KEY ("cursada_id") REFERENCES "cursadas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experiencias" ADD CONSTRAINT "experiencias_autor_id_fkey" FOREIGN KEY ("autor_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resumenes" ADD CONSTRAINT "resumenes_materia_id_fkey" FOREIGN KEY ("materia_id") REFERENCES "materias"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resumenes" ADD CONSTRAINT "resumenes_autor_id_fkey" FOREIGN KEY ("autor_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resumenes" ADD CONSTRAINT "resumenes_docente_id_fkey" FOREIGN KEY ("docente_id") REFERENCES "docentes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reportes" ADD CONSTRAINT "reportes_autor_id_fkey" FOREIGN KEY ("autor_id") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reportes" ADD CONSTRAINT "reportes_experiencia_id_fkey" FOREIGN KEY ("experiencia_id") REFERENCES "experiencias"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reportes" ADD CONSTRAINT "reportes_resumen_id_fkey" FOREIGN KEY ("resumen_id") REFERENCES "resumenes"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notificaciones" ADD CONSTRAINT "notificaciones_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuarios"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Reglas que Prisma no expresa en el esquema (escritas a mano, ver TASK-018).

ALTER TABLE "materias" ADD CONSTRAINT "materias_anio_check" CHECK ("anio" BETWEEN 1 AND 5);

ALTER TABLE "comisiones" ADD CONSTRAINT "comisiones_anio_check" CHECK ("anio" BETWEEN 1 AND 5);

ALTER TABLE "horarios_cursada" ADD CONSTRAINT "horarios_cursada_horas_check" CHECK (
  "hora_desde" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
  AND "hora_hasta" ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
  AND "hora_desde" < "hora_hasta"
);

-- Un criterio opcional sin puntuar es NULL, y un CHECK con resultado NULL se acepta.
ALTER TABLE "experiencias" ADD CONSTRAINT "experiencias_puntajes_check" CHECK (
  "puntaje_general" BETWEEN 1 AND 5
  AND "dificultad" BETWEEN 1 AND 5
  AND "carga" BETWEEN 1 AND 5
  AND "claridad" BETWEEN 1 AND 5
  AND "examenes_justos" BETWEEN 1 AND 5
  AND "presentaciones" BETWEEN 1 AND 5
);

ALTER TABLE "resumenes" ADD CONSTRAINT "resumenes_origen_check" CHECK (
  ("tipo" = 'LINK' AND "url" IS NOT NULL AND "clave_archivo" IS NULL AND "tamano_bytes" IS NULL)
  OR ("tipo" <> 'LINK' AND "url" IS NULL AND "clave_archivo" IS NOT NULL AND "tamano_bytes" IS NOT NULL)
);

ALTER TABLE "reportes" ADD CONSTRAINT "reportes_destino_check" CHECK (
  ("tipo" = 'EXPERIENCIA' AND "experiencia_id" IS NOT NULL AND "resumen_id" IS NULL)
  OR ("tipo" = 'RESUMEN' AND "resumen_id" IS NOT NULL AND "experiencia_id" IS NULL)
);
