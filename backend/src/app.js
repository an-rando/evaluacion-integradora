import express from 'express'
import cors from 'cors'
import { actividadesRouter } from './routes/actividades.routes.js'

export const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/salud', (req, res) => {
  res.json({ ok: true })
})

app.use('/api/actividades', actividadesRouter)

app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' })
})

app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: 'Error interno del servidor' })
})
