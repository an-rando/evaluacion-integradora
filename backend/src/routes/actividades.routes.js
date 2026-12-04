import { Router } from 'express'
import { prisma } from '../db.js'

export const actividadesRouter = Router()

actividadesRouter.get('/', async (req, res) => {
  const actividades = await prisma.actividad.findMany({
    orderBy: { fechaLimite: 'asc' },
    include: { criterios: { orderBy: { orden: 'asc' } } },
  })
  res.json(actividades)
})
