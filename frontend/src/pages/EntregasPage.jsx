import { useEffect, useState } from 'react'
import { api, formatearFecha } from '../api.js'

export default function EntregasPage() {
  const [actividades, setActividades] = useState([])
  const [actividadId, setActividadId] = useState('')
  const [error, setError] = useState(null)

  useEffect(() => {
    api('/actividades')
      .then((datos) => {
        setActividades(datos)
        if (datos.length > 0) setActividadId(String(datos[0].id))
      })
      .catch((e) => setError(e.message))
  }, [])

  const actividad = actividades.find((a) => String(a.id) === actividadId)

  return (
    <>
      <h1>Entregas por actividad</h1>
      {error && <p className="error">{error}</p>}

      <div className="tarjeta fila">
        <label htmlFor="actividad">Actividad:</label>
        <select id="actividad" value={actividadId} onChange={(e) => setActividadId(e.target.value)}>
          {actividades.map((a) => (
            <option key={a.id} value={a.id}>
              {a.titulo}
            </option>
          ))}
        </select>
        {actividad && (
          <span className="muted">
            Fecha límite: {formatearFecha(actividad.fechaLimite)} · Ponderación: {actividad.ponderacion}%
          </span>
        )}
      </div>

    </>
  )
}
