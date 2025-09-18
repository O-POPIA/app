import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import axios from 'axios';
import { Toaster } from 'sonner';

// Components
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import LoginPage from './components/LoginPage';
import AmbientePage from './components/AmbientePage';
import ConsumoPage from './components/ConsumoPage';
import DeveloperPage from './components/DeveloperPage';
import HistoricoPage from './components/HistoricoPage';
import ConfiguracoesPage from './components/ConfiguracoesPage';

import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    // Check if user is already logged in (simple localStorage check)
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
    }
  }, []);

  const handleLogin = (user) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    localStorage.setItem('currentUser', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('currentUser');
  };

  if (!isAuthenticated) {
    return (
      <div className="App">
        <LoginPage onLogin={handleLogin} />
        <Toaster position="top-right" />
      </div>
    );
  }

  return (
    <div className="App">
      <BrowserRouter>
        <div className="flex h-screen bg-gradient-to-br from-emerald-50 to-teal-50">
          <Sidebar 
            collapsed={sidebarCollapsed}
            onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
            onLogout={handleLogout}
            currentUser={currentUser}
          />
          
          <main className={`flex-1 overflow-hidden transition-all duration-300 ${
            sidebarCollapsed ? 'ml-16' : 'ml-64'
          }`}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/ambiente" element={<AmbientePage />} />
              <Route path="/consumo" element={<ConsumoPage />} />
              <Route path="/desenvolvedor" element={<DeveloperPage />} />
              <Route path="/historico" element={<HistoricoPage />} />
              <Route path="/configuracoes" element={<ConfiguracoesPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
      <Toaster position="top-right" />
    </div>
  );
}

export default App;