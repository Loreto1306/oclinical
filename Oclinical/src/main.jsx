import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'

import Layout     from './components/Layout'
import Dashboard  from './pages/Dashboard'
import NovaGuia   from './pages/NovaGuia'
import ListaGuias from './pages/ListaGuias'
import Lotes      from './pages/Lotes'
import Cadastros  from './pages/Cadastros'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index            element={<Dashboard />} />
          <Route path="guias"     element={<ListaGuias />} />
          <Route path="guias/nova" element={<NovaGuia />} />
          <Route path="lotes"     element={<Lotes />} />
          <Route path="cadastros" element={<Cadastros />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </StrictMode>
)
