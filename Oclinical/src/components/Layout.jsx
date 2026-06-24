import { NavLink, Outlet } from 'react-router-dom'
import {
  Squares2X2Icon,
  PlusCircleIcon,
  ClipboardDocumentListIcon,
  FolderOpenIcon,
  UsersIcon,
} from '@heroicons/react/24/outline'

const nav = [
  { to: '/',           label: 'Dashboard', Icon: Squares2X2Icon,           end: true  },
  { to: '/guias/nova', label: 'Nova Guia', Icon: PlusCircleIcon,           end: true  },
  { to: '/guias',      label: 'Guias',     Icon: ClipboardDocumentListIcon, end: true  },
  { to: '/lotes',      label: 'Lotes',     Icon: FolderOpenIcon,           end: false },
  { to: '/cadastros',  label: 'Cadastros', Icon: UsersIcon,                end: false },
]

export default function Layout() {
  return (
    <div className="flex h-screen bg-slate-100 font-sans">

      {/* ── Sidebar ── */}
      <aside className="w-56 bg-slate-900 flex flex-col shrink-0">

        {/* Logo */}
        <div className="px-5 py-5 border-b border-slate-700/50">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded bg-blue-600 flex items-center justify-center shrink-0">
              <span className="text-white text-xs font-black tracking-tighter">OC</span>
            </div>
            <div>
              <p className="text-white text-sm font-semibold leading-tight">OClinical</p>
              <p className="text-slate-500 text-xs leading-tight">Emissão TISS</p>
            </div>
          </div>
        </div>

        {/* Navegação */}
        <nav className="flex-1 px-2.5 py-4 space-y-0.5">
          {nav.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors
                 ${isActive
                   ? 'bg-blue-600 text-white'
                   : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'}`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Rodapé */}
        <div className="px-5 py-4 border-t border-slate-700/50">
          <p className="text-slate-500 text-xs">Admin · TISS 4.03.00</p>
        </div>

      </aside>

      {/* ── Conteúdo ── */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>

    </div>
  )
}
