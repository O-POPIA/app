import React, { useState, useEffect } from 'react';
import { 
  Code, 
  Settings, 
  Wind, 
  Thermometer, 
  Droplets, 
  Clock,
  Save,
  AlertTriangle,
  Info
} from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const DeveloperPage = () => {
  const [settings, setSettings] = useState({
    pollution_level: 25.0,
    running_hours: 8.0,
    temperature: 23.0,
    humidity: 45.0
  });
  const [loading, setLoading] = useState(false);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    fetchSettings();
    fetchAlerts();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get(`${API}/developer/settings`);
      setSettings(response.data);
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
    }
  };

  const fetchAlerts = async () => {
    try {
      const response = await axios.get(`${API}/alerts`);
      setAlerts(response.data);
    } catch (error) {
      console.error('Erro ao carregar alertas:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setSettings(prev => ({
      ...prev,
      [field]: parseFloat(value) || 0
    }));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await axios.post(`${API}/developer/settings`, settings);
      toast.success('Configurações salvas com sucesso!');
      
      // Check if alert should be triggered
      if (settings.pollution_level >= 50) {
        toast.warning('⚠️ Nível de contaminação alto! Purificador deve ser ativado.');
      }
      
      // Refresh alerts
      setTimeout(fetchAlerts, 1000);
    } catch (error) {
      toast.error('Erro ao salvar configurações');
    } finally {
      setLoading(false);
    }
  };

  const calculateConsumption = (hours) => {
    return (hours * 0.08).toFixed(3);
  };

  const getAirQualityStatus = (level) => {
    if (level < 20) return { label: 'Excelente', color: 'text-green-600', bg: 'bg-green-50' };
    if (level < 40) return { label: 'Boa', color: 'text-yellow-600', bg: 'bg-yellow-50' };
    if (level < 60) return { label: 'Moderada', color: 'text-orange-600', bg: 'bg-orange-50' };
    return { label: 'Ruim', color: 'text-red-600', bg: 'bg-red-50' };
  };

  const airStatus = getAirQualityStatus(settings.pollution_level);

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex items-center space-x-4 mb-8">
        <div className="p-3 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl">
          <Code className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Painel do Desenvolvedor</h1>
          <p className="text-gray-600">Configure parâmetros de simulação do ambiente</p>
        </div>
      </div>

      {/* Warning Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 animate-slide-in-down">
        <div className="flex items-start space-x-3">
          <Info className="w-5 h-5 text-blue-500 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-800 mb-1">Modo Desenvolvedor</h3>
            <p className="text-blue-700 text-sm">
              Esta seção permite simular dados do purificador para fins de demonstração. 
              Os valores aqui definidos serão refletidos em tempo real no dashboard e outras seções do sistema.
            </p>
          </div>
        </div>
      </div>

      {/* Active Alerts */}
      {alerts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 animate-slide-in-down">
          <div className="flex items-center space-x-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <h3 className="font-semibold text-red-800">Alertas Ativos do Sistema</h3>
          </div>
          <div className="space-y-2">
            {alerts.map((alert) => (
              <div key={alert.id} className="text-red-700 text-sm bg-red-100 p-2 rounded-lg">
                {alert.message}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Settings Panel */}
        <div className="card animate-slide-in-right">
          <div className="flex items-center space-x-3 mb-6">
            <Settings className="w-6 h-6 text-purple-500" />
            <h2 className="text-xl font-semibold text-gray-900">Configurações de Simulação</h2>
          </div>

          <div className="space-y-6">
            
            {/* Pollution Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Wind className="w-4 h-4 inline mr-2" />
                Nível de Contaminação do Ar (%)
              </label>
              <div className="space-y-2">
                <input
                  type="range"
                  min="0"
                  max="100"
                  step="0.1"
                  value={settings.pollution_level}
                  onChange={(e) => handleInputChange('pollution_level', e.target.value)}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  style={{
                    background: `linear-gradient(to right, #22c55e 0%, #eab308 25%, #f59e0b 50%, #ef4444 75%, #dc2626 100%)`
                  }}
                />
                <div className="flex justify-between items-center">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={settings.pollution_level}
                    onChange={(e) => handleInputChange('pollution_level', e.target.value)}
                    className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${airStatus.color} ${airStatus.bg}`}>
                    {airStatus.label}
                  </span>
                </div>
              </div>
              
              {settings.pollution_level >= 50 && (
                <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-red-500" />
                    <span className="text-red-700 text-sm font-medium">
                      ⚠️ ALERTA: Contaminação crítica! Purificador deve ser ativado.
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Temperature */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Thermometer className="w-4 h-4 inline mr-2" />
                Temperatura Ambiente (°C)
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="range"
                  min="10"
                  max="40"
                  step="0.1"
                  value={settings.temperature}
                  onChange={(e) => handleInputChange('temperature', e.target.value)}
                  className="flex-1 h-2 bg-gradient-to-r from-blue-400 via-green-400 to-red-400 rounded-lg appearance-none cursor-pointer"
                />
                <input
                  type="number"
                  min="10"
                  max="40"
                  step="0.1"
                  value={settings.temperature}
                  onChange={(e) => handleInputChange('temperature', e.target.value)}
                  className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <span className="text-sm text-gray-600">°C</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">Faixa ideal: 20-25°C</p>
            </div>

            {/* Humidity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Droplets className="w-4 h-4 inline mr-2" />
                Umidade Relativa (%)
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="range"
                  min="20"
                  max="80"
                  step="0.1"
                  value={settings.humidity}
                  onChange={(e) => handleInputChange('humidity', e.target.value)}
                  className="flex-1 h-2 bg-gradient-to-r from-yellow-400 via-blue-400 to-blue-600 rounded-lg appearance-none cursor-pointer"
                />
                <input
                  type="number"
                  min="20"
                  max="80"
                  step="0.1"
                  value={settings.humidity}
                  onChange={(e) => handleInputChange('humidity', e.target.value)}
                  className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <span className="text-sm text-gray-600">%</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">Faixa ideal: 40-60%</p>
            </div>

            {/* Running Hours */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Clock className="w-4 h-4 inline mr-2" />
                Horas de Funcionamento
              </label>
              <div className="flex items-center space-x-3">
                <input
                  type="range"
                  min="0"
                  max="24"
                  step="0.1"
                  value={settings.running_hours}
                  onChange={(e) => handleInputChange('running_hours', e.target.value)}
                  className="flex-1 h-2 bg-gradient-to-r from-green-400 to-emerald-600 rounded-lg appearance-none cursor-pointer"
                />
                <input
                  type="number"
                  min="0"
                  max="24"
                  step="0.1"
                  value={settings.running_hours}
                  onChange={(e) => handleInputChange('running_hours', e.target.value)}
                  className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
                <span className="text-sm text-gray-600">h</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">Máximo: 24 horas por dia</p>
            </div>

            {/* Save Button */}
            <button
              onClick={handleSave}
              disabled={loading}
              className="w-full py-3 px-4 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-medium rounded-xl hover:from-purple-600 hover:to-indigo-700 transition-all duration-200 transform hover:-translate-y-1 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="loading-spinner mr-2"></div>
                  Salvando...
                </div>
              ) : (
                <div className="flex items-center justify-center">
                  <Save className="w-5 h-5 mr-2" />
                  Aplicar Configurações
                </div>
              )}
            </button>
          </div>
        </div>

        {/* Preview Panel */}
        <div className="space-y-6">
          
          {/* Real-time Preview */}
          <div className="card animate-slide-in-right" style={{ animationDelay: '0.1s' }}>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Visualização em Tempo Real</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-700">Qualidade do Ar</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${airStatus.color} ${airStatus.bg}`}>
                  {settings.pollution_level.toFixed(1)}% - {airStatus.label}
                </span>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-700">Temperatura</span>
                <span className="text-orange-600 font-semibold">
                  {settings.temperature.toFixed(1)}°C
                </span>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-700">Umidade</span>
                <span className="text-blue-600 font-semibold">
                  {settings.humidity.toFixed(1)}%
                </span>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="font-medium text-gray-700">Horas de Uso</span>
                <span className="text-emerald-600 font-semibold">
                  {settings.running_hours.toFixed(1)}h
                </span>
              </div>
            </div>
          </div>

          {/* Consumption Calculator */}
          <div className="card animate-slide-in-right" style={{ animationDelay: '0.2s' }}>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Calculador de Consumo</h3>
            
            <div className="space-y-4">
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                <div className="text-center">
                  <p className="text-sm text-emerald-700 mb-1">Consumo Calculado</p>
                  <p className="text-2xl font-bold text-emerald-800">
                    {calculateConsumption(settings.running_hours)} kW/h
                  </p>
                  <p className="text-xs text-emerald-600 mt-1">
                    Baseado em 0,08 kW/h por hora de funcionamento
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-600">Custo Diário</p>
                  <p className="font-semibold text-gray-900">
                    R$ {(parseFloat(calculateConsumption(settings.running_hours)) * 0.5).toFixed(2)}
                  </p>
                </div>
                <div className="text-center p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-600">Custo Mensal</p>
                  <p className="font-semibold text-gray-900">
                    R$ {(parseFloat(calculateConsumption(settings.running_hours)) * 0.5 * 30).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* System Info */}
          <div className="card animate-slide-in-right" style={{ animationDelay: '0.3s' }}>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Informações do Sistema</h3>
            
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Modo de Operação:</span>
                <span className="font-medium">Simulação</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Modelo do Purificador:</span>
                <span className="font-medium">Air-Vital Pro X1</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Capacidade:</span>
                <span className="font-medium">500 m³/h</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Eficiência de Filtração:</span>
                <span className="font-medium">99.9%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Última Atualização:</span>
                <span className="font-medium">{new Date().toLocaleTimeString('pt-BR')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeveloperPage;