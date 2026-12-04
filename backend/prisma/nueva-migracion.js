import { execSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'

const nombre = (process.argv[2] ?? '').trim().replace(/[^a-zA-Z0-9_]/g, '_') || 'migracion'

const prisma = (args, opciones = {}) =>
  execSync(`npx prisma ${args}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], ...opciones })

const sql = prisma(
  'migrate diff --from-schema-datasource prisma/schema.prisma --to-schema-datamodel prisma/schema.prisma --script',
)

if (!/^\s*[A-Z]/m.test(sql)) {
  console.log('No hay cambios entre schema.prisma y la base. No se creó ninguna migración.')
  process.exit(0)
}

const fecha = new Date().toISOString().replace(/\D/g, '').slice(0, 14)
const carpeta = `prisma/migrations/${fecha}_${nombre}`
mkdirSync(carpeta, { recursive: true })
writeFileSync(`${carpeta}/migration.sql`, sql)
console.log(`Migración creada en ${carpeta}/migration.sql:\n\n${sql}`)

prisma('migrate deploy', { stdio: 'inherit' })
prisma('generate', { stdio: 'inherit' })
console.log('\nListo. Reinicia el backend para usar el cliente actualizado.')
