import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Wind, 
  Zap, 
  Settings, 
  History,
  Code,
  LogOut,
  Menu,
  X
} from 'lucide-react';

const Sidebar = ({ collapsed, onToggle, onLogout, currentUser }) => {
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: Wind, label: 'Ambiente', path: '/ambiente' },
    { icon: Zap, label: 'Consumo', path: '/consumo' },
    { icon: History, label: 'Histórico', path: '/historico' },
    { icon: Settings, label: 'Configurações', path: '/configuracoes' },
    { icon: Code, label: 'Desenvolvedor', path: '/desenvolvedor' },
  ];

  return (
    <div className={`fixed left-0 top-0 h-full bg-white/90 backdrop-blur-xl border-r border-emerald-100 transition-all duration-300 z-50 ${
      collapsed ? 'w-16' : 'w-64'
    }`}>
      
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-emerald-100">
        {!collapsed && (
          <div className="flex items-center space-x-3">
            <img 
              src="https://customer-assets.emergentagent.com/job_6add3c11-07aa-455c-b9bc-eefe9dffccb0/artifacts/e8ms5x4w_AIR.png" 
              alt="Air-Vital Logo" 
              className="w-10 h-10 rounded-full"
            />
            <div>
              <h1 className="font-bold text-lg text-emerald-900">Air-Vital</h1>
              <p className="text-xs text-emerald-600">Bem-vindo ao Futuro</p>
            </div>
          </div>
        )}
        
        <button
          onClick={onToggle}
          className="p-2 hover:bg-emerald-50 rounded-lg transition-colors"
        >
          {collapsed ? <Menu className="w-5 h-5 text-emerald-700" /> : <X className="w-5 h-5 text-emerald-700" />}
        </button>
      </div>

      {/* User Info */}
      {!collapsed && currentUser && (
        <div className="p-4 border-b border-emerald-100">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full flex items-center justify-center">
              <span className="text-white font-semibold text-sm">
                {currentUser.username?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-medium text-gray-900">{currentUser.username}</p>
              <p className="text-sm text-emerald-600">Usuário Ativo</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3 py-3 rounded-xl transition-all duration-200 group ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg'
                      : 'text-gray-700 hover:bg-emerald-50 hover:text-emerald-700'
                  }`
                }
              >
                <item.icon className={`w-5 h-5 ${collapsed ? 'mx-auto' : ''}`} />
                {!collapsed && (
                  <span className="font-medium">{item.label}</span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Logout Button */}
      <div className="p-4 border-t border-emerald-100">
        <button
          onClick={onLogout}
          className={`flex items-center space-x-3 px-3 py-3 w-full rounded-xl text-red-600 hover:bg-red-50 transition-colors ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut className="w-5 h-5" />
          {!collapsed && <span className="font-medium">Sair</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;