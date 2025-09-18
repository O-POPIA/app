import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Bell, 
  Shield, 
  Monitor,
  Wifi,
  Database,
  Clock,
  Save,
  RotateCcw,
  User,
  Lock,
  Mail,
  Smartphone,
  Download,
  Upload
} from 'lucide-react';
import { toast } from 'sonner';
import { Switch } from '../components/ui/switch';

const ConfiguracoesPage = () => {
  const [settings, setSettings] = useState({
    // Notification Settings
    email_notifications: true,
    push_notifications: true,
    critical_alerts: true,
    maintenance_reminders: false,
    
    // Device Settings
    auto_mode: true,
    energy_saving: false,
    night_mode: true,
    filter_reminder: true,
    
    // System Settings
    data_retention: '30',
    backup_frequency: 'weekly',
    update_check: true,
    performance_mode: 'balanced',
    
    // User Preferences
    theme: 'light',
    language: 'pt-BR',
    timezone: 'America/Sao_Paulo',
    dashboard_refresh: '30'
  });

  const [userProfile, setUserProfile] = useState({
    name: 'Usuário Admin',
    email: 'admin@airvital.com',
    phone: '+55 11 99999-9999',
    role: 'Administrador'
  });

  const [loading, setLoading] = useState(false);

  const handleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleProfileChange = (key, value) => {
    setUserProfile(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const saveSettings = async () => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Configurações salvas com sucesso!');
    } catch (error) {
      toast.error('Erro ao salvar configurações');
    } finally {
      setLoading(false);
    }
  };

  const resetSettings = () => {
    setSettings({
      email_notifications: true,
      push_notifications: true,
      critical_alerts: true,
      maintenance_reminders: false,
      auto_mode: true,
      energy_saving: false,
      night_mode: true,
      filter_reminder: true,
      data_retention: '30',
      backup_frequency: 'weekly',
      update_check: true,
      performance_mode: 'balanced',
      theme: 'light',
      language: 'pt-BR',
      timezone: 'America/Sao_Paulo',
      dashboard_refresh: '30'
    });
    toast.success('Configurações restauradas para o padrão');
  };

  const exportSettings = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'air_vital_configuracoes.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Configurações exportadas com sucesso!');
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-gradient-to-br from-gray-500 to-slate-600 rounded-xl">
            <Settings className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Configurações</h1>
            <p className="text-gray-600">Personalize e configure o sistema Air-Vital</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={resetSettings}
            className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restaurar Padrão</span>
          </button>
          
          <button
            onClick={exportSettings}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Exportar</span>
          </button>
          
          <button
            onClick={saveSettings}
            disabled={loading}
            className="flex items-center space-x-2 px-6 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-xl hover:from-emerald-600 hover:to-teal-600 transition-colors disabled:opacity-50"
          >
            {loading ? (
              <>
                <div className="loading-spinner w-4 h-4"></div>
                <span>Salvando...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Salvar</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* User Profile */}
        <div className="card animate-slide-in-right">
          <div className="flex items-center space-x-3 mb-6">
            <User className="w-6 h-6 text-gray-500" />
            <h2 className="text-xl font-semibold text-gray-900">Perfil do Usuário</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nome Completo</label>
              <input
                type="text"
                value={userProfile.name}
                onChange={(e) => handleProfileChange('name', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={userProfile.email}
                  onChange={(e) => handleProfileChange('email', e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Telefone</label>
              <div className="relative">
                <Smartphone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={userProfile.phone}
                  onChange={(e) => handleProfileChange('phone', e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Função</label>
              <input
                type="text"
                value={userProfile.role}
                disabled
                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500"
              />
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.1s' }}>
          <div className="flex items-center space-x-3 mb-6">
            <Bell className="w-6 h-6 text-yellow-500" />
            <h2 className="text-xl font-semibold text-gray-900">Notificações</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Notificações por Email</p>
                <p className="text-sm text-gray-600">Receber alertas e relatórios por email</p>
              </div>
              <Switch
                checked={settings.email_notifications}
                onCheckedChange={(checked) => handleSettingChange('email_notifications', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Notificações Push</p>
                <p className="text-sm text-gray-600">Alertas instantâneos no navegador</p>
              </div>
              <Switch
                checked={settings.push_notifications}
                onCheckedChange={(checked) => handleSettingChange('push_notifications', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Alertas Críticos</p>
                <p className="text-sm text-gray-600">Notificações de emergência</p>
              </div>
              <Switch
                checked={settings.critical_alerts}
                onCheckedChange={(checked) => handleSettingChange('critical_alerts', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Lembretes de Manutenção</p>
                <p className="text-sm text-gray-600">Avisos sobre manutenção preventiva</p>
              </div>
              <Switch
                checked={settings.maintenance_reminders}
                onCheckedChange={(checked) => handleSettingChange('maintenance_reminders', checked)}
              />
            </div>
          </div>
        </div>

        {/* Device Settings */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.2s' }}>
          <div className="flex items-center space-x-3 mb-6">
            <Monitor className="w-6 h-6 text-blue-500" />
            <h2 className="text-xl font-semibold text-gray-900">Configurações do Dispositivo</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Modo Automático</p>
                <p className="text-sm text-gray-600">Ajuste baseado na qualidade do ar</p>
              </div>
              <Switch
                checked={settings.auto_mode}
                onCheckedChange={(checked) => handleSettingChange('auto_mode', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Economia de Energia</p>
                <p className="text-sm text-gray-600">Otimização para menor consumo</p>
              </div>
              <Switch
                checked={settings.energy_saving}
                onCheckedChange={(checked) => handleSettingChange('energy_saving', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Modo Noturno</p>
                <p className="text-sm text-gray-600">Operação silenciosa durante a noite</p>
              </div>
              <Switch
                checked={settings.night_mode}
                onCheckedChange={(checked) => handleSettingChange('night_mode', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Lembrete de Filtro</p>
                <p className="text-sm text-gray-600">Avisos para troca do filtro</p>
              </div>
              <Switch
                checked={settings.filter_reminder}
                onCheckedChange={(checked) => handleSettingChange('filter_reminder', checked)}
              />
            </div>
          </div>
        </div>

        {/* System Settings */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center space-x-3 mb-6">
            <Database className="w-6 h-6 text-purple-500" />
            <h2 className="text-xl font-semibold text-gray-900">Configurações do Sistema</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Retenção de Dados</label>
              <select
                value={settings.data_retention}
                onChange={(e) => handleSettingChange('data_retention', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="7">7 dias</option>
                <option value="30">30 dias</option>
                <option value="90">90 dias</option>
                <option value="365">1 ano</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Frequência de Backup</label>
              <select
                value={settings.backup_frequency}
                onChange={(e) => handleSettingChange('backup_frequency', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="daily">Diário</option>
                <option value="weekly">Semanal</option>
                <option value="monthly">Mensal</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Modo de Performance</label>
              <select
                value={settings.performance_mode}
                onChange={(e) => handleSettingChange('performance_mode', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
              >
                <option value="high">Alto Desempenho</option>
                <option value="balanced">Balanceado</option>
                <option value="power_saving">Economia de Energia</option>
              </select>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">Verificar Atualizações</p>
                <p className="text-sm text-gray-600">Buscar atualizações automaticamente</p>
              </div>
              <Switch
                checked={settings.update_check}
                onCheckedChange={(checked) => handleSettingChange('update_check', checked)}
              />
            </div>
          </div>
        </div>

        {/* Interface Settings */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center space-x-3 mb-6">
            <Monitor className="w-6 h-6 text-emerald-500" />
            <h2 className="text-xl font-semibold text-gray-900">Interface e Preferências</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tema</label>
              <select
                value={settings.theme}
                onChange={(e) => handleSettingChange('theme', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="light">Claro</option>
                <option value="dark">Escuro</option>
                <option value="auto">Automático</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Idioma</label>
              <select
                value={settings.language}
                onChange={(e) => handleSettingChange('language', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="pt-BR">Português (Brasil)</option>
                <option value="en-US">English (US)</option>
                <option value="es-ES">Español</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Fuso Horário</label>
              <select
                value={settings.timezone}
                onChange={(e) => handleSettingChange('timezone', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="America/Sao_Paulo">São Paulo (GMT-3)</option>
                <option value="America/New_York">New York (GMT-5)</option>
                <option value="Europe/London">London (GMT+0)</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Atualização do Dashboard (segundos)</label>
              <select
                value={settings.dashboard_refresh}
                onChange={(e) => handleSettingChange('dashboard_refresh', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              >
                <option value="10">10 segundos</option>
                <option value="30">30 segundos</option>
                <option value="60">1 minuto</option>
                <option value="300">5 minutos</option>
              </select>
            </div>
          </div>
        </div>

        {/* Security Settings */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.5s' }}>
          <div className="flex items-center space-x-3 mb-6">
            <Shield className="w-6 h-6 text-red-500" />
            <h2 className="text-xl font-semibold text-gray-900">Segurança</h2>
          </div>

          <div className="space-y-4">
            <button className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="flex items-center space-x-3">
                <Lock className="w-5 h-5 text-gray-600" />
                <div className="text-left">
                  <p className="font-medium text-gray-900">Alterar Senha</p>
                  <p className="text-sm text-gray-600">Atualizar sua senha de acesso</p>
                </div>
              </div>
              <span className="text-gray-400">→</span>
            </button>
            
            <button className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="flex items-center space-x-3">
                <Smartphone className="w-5 h-5 text-gray-600" />
                <div className="text-left">
                  <p className="font-medium text-gray-900">Autenticação em Dois Fatores</p>
                  <p className="text-sm text-gray-600">Adicionar camada extra de segurança</p>
                </div>
              </div>
              <span className="text-gray-400">→</span>
            </button>
            
            <button className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="flex items-center space-x-3">
                <Clock className="w-5 h-5 text-gray-600" />
                <div className="text-left">
                  <p className="font-medium text-gray-900">Histórico de Acesso</p>
                  <p className="text-sm text-gray-600">Ver últimos acessos à conta</p>
                </div>
              </div>
              <span className="text-gray-400">→</span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="card animate-slide-in-right" style={{ animationDelay: '0.6s' }}>
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Air-Vital Sistema de Controle</h3>
          <p className="text-gray-600 mb-2">Versão 1.0.0 - Build 2024.01</p>
          <p className="text-sm text-gray-500">
            © 2024 Air-Vital. Todos os direitos reservados. "Bem-vindo ao Futuro"
          </p>
        </div>
      </div>
    </div>
  );
};

export default ConfiguracoesPage;