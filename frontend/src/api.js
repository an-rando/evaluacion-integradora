const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'

export async function api(ruta, { method = 'GET', body } = {}) {
  const res = await fetch(`${API_URL}${ruta}`, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  const datos = res.status === 204 ? null : await res.json().catch(() => null)
  if (!res.ok) {
    const error = new Error(datos?.error ?? `Error ${res.status}`)
    error.status = res.status
    error.detalles = datos?.detalles
    throw error
  }
  return datos
}

export function formatearNota(nota) {
  return nota === null || nota === undefined ? '—' : Number(nota).toFixed(1)
}

export function formatearFecha(fecha) {
  return new Date(fecha).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' })
}
