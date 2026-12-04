import { NavLink, Navigate, Route, Routes } from 'react-router'
import LoginPage from './pages/LoginPage.jsx'
import MiGrupoPage from './pages/MiGrupoPage.jsx'
import MisEntregasPage from './pages/MisEntregasPage.jsx'
import EntregasPage from './pages/EntregasPage.jsx'
import ActaPage from './pages/ActaPage.jsx'

export default function App() {
  return (
    <>
      <header className="barra">
        <strong>Mini-Seutils</strong>
        <nav>
          <NavLink to="/mi-grupo">Mi grupo</NavLink>
          <NavLink to="/mis-entregas">Mis entregas</NavLink>
          <NavLink to="/entregas">Entregas</NavLink>
          <NavLink to="/acta">Acta de notas</NavLink>
        </nav>
      </header>
      <main className="contenedor">
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/mi-grupo" element={<MiGrupoPage />} />
          <Route path="/mis-entregas" element={<MisEntregasPage />} />
          <Route path="/entregas" element={<EntregasPage />} />
          <Route path="/acta" element={<ActaPage />} />
        </Routes>
      </main>
    </>
  )
}
