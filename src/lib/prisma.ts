import { PrismaClient } from '@prisma/client'
import { env } from '@/env'; // Security C7: trigger env validation on startup

// Sin connection_limit explícito, Prisma dimensiona el pool en cpus * 2 + 1 (25
// conexiones en una máquina de 12 hilos). `next build` prerenderiza en varios
// procesos y cada uno instancia su propio cliente — el singleton de abajo vive
// en globalThis, que es por proceso, así que no puede evitarlo. Con 4 workers ya
// se alcanzan las 100 conexiones del default de Postgres y el build muere con
// P2037 "too many clients already".
//
// Sólo aplicamos el límite si la URL no lo trae: en producción, detrás de un
// pooler, el valor correcto puede ser otro y debe mandar la configuración.
const DEFAULT_CONNECTION_LIMIT = '5'

const buildDatasourceUrl = () => {
  try {
    const url = new URL(env.DATABASE_URL)

    if (!url.searchParams.has('connection_limit')) {
      url.searchParams.set('connection_limit', DEFAULT_CONNECTION_LIMIT)
    }

    return url.toString()
  } catch {
    // Si la URL no es parseable dejamos que Prisma reporte el error real.
    return env.DATABASE_URL
  }
}

const prismaClientSingleton = () => {
  return new PrismaClient({
    datasourceUrl: buildDatasourceUrl()
  })
}

type PrismaClientSingleton = ReturnType<typeof prismaClientSingleton>

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClientSingleton | undefined
}

const prisma = globalForPrisma.prisma ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma