import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

function diaRelativo(dias) {
  const fecha = new Date()
  fecha.setDate(fecha.getDate() + dias)
  fecha.setHours(23, 59, 59, 0)
  return fecha
}

const CLAVE = 'clave123'

const docente = ['Docente Demo', 'docente@ejemplo.cl']

const estudiantes = [
  ['Valentina Rojas', 'valentina.rojas@alumnos.ejemplo.cl'],
  ['Matías González', 'matias.gonzalez@alumnos.ejemplo.cl'],
  ['Catalina Muñoz', 'catalina.munoz@alumnos.ejemplo.cl'],
  ['Benjamín Soto', 'benjamin.soto@alumnos.ejemplo.cl'],
  ['Fernanda Contreras', 'fernanda.contreras@alumnos.ejemplo.cl'],
  ['Joaquín Silva', 'joaquin.silva@alumnos.ejemplo.cl'],
  ['Antonia Martínez', 'antonia.martinez@alumnos.ejemplo.cl'],
  ['Tomás Sepúlveda', 'tomas.sepulveda@alumnos.ejemplo.cl'],
  ['Isidora Morales', 'isidora.morales@alumnos.ejemplo.cl'],
  ['Diego Fuentes', 'diego.fuentes@alumnos.ejemplo.cl'],
  ['Josefa Araya', 'josefa.araya@alumnos.ejemplo.cl'],
  ['Martín Espinoza', 'martin.espinoza@alumnos.ejemplo.cl'],
]

const actividades = [
  {
    titulo: 'Informe de requisitos',
    descripcion: 'Documento con el contexto del problema y los requisitos del sistema.',
    fechaLimite: diaRelativo(-3),
    ponderacion: 30,
    criterios: [
      ['Contexto y problema', 10],
      ['Requisitos funcionales', 20],
      ['Requisitos no funcionales', 10],
      ['Redacción y formato', 10],
    ],
  },
  {
    titulo: 'Prototipo funcional',
    descripcion: 'Primera versión ejecutable del sistema.',
    fechaLimite: diaRelativo(1),
    ponderacion: 30,
    criterios: [
      ['Funcionalidad', 30],
      ['Interfaz de usuario', 15],
      ['Calidad del código', 15],
    ],
  },
  {
    titulo: 'Presentación final',
    descripcion: 'Presentación y demostración del sistema terminado.',
    fechaLimite: diaRelativo(7),
    ponderacion: 40,
    criterios: [
      ['Contenido', 20],
      ['Demostración', 20],
      ['Respuesta a preguntas', 10],
    ],
  },
]

async function main() {
  const tablas = await prisma.$queryRaw`
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`
  if (tablas.length > 0) {
    const lista = tablas.map((t) => `"${t.tablename}"`).join(', ')
    await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${lista} RESTART IDENTITY CASCADE`)
  }

  const passwordHash = await bcrypt.hash(CLAVE, 10)
  await prisma.usuario.create({
    data: { nombre: docente[0], email: docente[1], passwordHash, rol: 'DOCENTE' },
  })
  for (const [nombre, email] of estudiantes) {
    await prisma.usuario.create({ data: { nombre, email, passwordHash, rol: 'ESTUDIANTE' } })
  }

  for (const { criterios, ...actividad } of actividades) {
    await prisma.actividad.create({
      data: {
        ...actividad,
        criterios: {
          create: criterios.map(([descripcion, puntajeMaximo], i) => ({
            descripcion,
            puntajeMaximo,
            orden: i + 1,
          })),
        },
      },
    })
  }

  console.log(`Seed listo: 1 docente, ${estudiantes.length} estudiantes, ${actividades.length} actividades. Contraseña: ${CLAVE}`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
