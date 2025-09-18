import React, { useState, useEffect } from 'react';
import { 
  Wind, 
  Zap, 
  Thermometer, 
  Droplets, 
  Power, 
  AlertTriangle,
  TrendingUp,
  Activity
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const [airQuality, setAirQuality] = useState(null);
  const [deviceStatus, setDeviceStatus] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [airRes, deviceRes, alertsRes, consumptionRes, airStatsRes] = await Promise.all([
        axios.get(`${API}/air-quality`),
        axios.get(`${API}/device/status`),
        axios.get(`${API}/alerts`),
        axios.get(`${API}/stats/consumption`),
        axios.get(`${API}/stats/air-quality`)
      ]);

      setAirQuality(airRes.data);
      setDeviceStatus(deviceRes.data);
      setAlerts(alertsRes.data);
      setStats({
        ...consumptionRes.data,
        ...airStatsRes.data
      });
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast.error('Erro ao carregar dados do dashboard');
    } finally {
      setLoading(false);
    }
  };

  const toggleDevice = async () => {
    try {
      const newStatus = deviceStatus?.status === 'on' ? 'off' : 'on';
      const response = await axios.post(`${API}/device/control?status=${newStatus}`);
      setDeviceStatus(response.data);
      toast.success(`Purificador ${newStatus === 'on' ? 'ligado' : 'desligado'} com sucesso!`);
      
      // Refresh data after status change
      setTimeout(fetchDashboardData, 1000);
    } catch (error) {
      toast.error('Erro ao controlar dispositivo');
    }
  };

  const getAirQualityColor = (level) => {
    if (level < 20) return '#22c55e'; // Green
    if (level < 40) return '#eab308'; // Yellow
    if (level < 60) return '#f59e0b'; // Orange
    return '#ef4444'; // Red
  };

  const getAirQualityLabel = (level) => {
    if (level < 20) return 'Excelente';
    if (level < 40) return 'Boa';
    if (level < 60) return 'Moderada';
    return 'Ruim';
  };

  // Sample data for charts
  const consumptionData = [
    { name: 'Seg', consumption: 0.6 },
    { name: 'Ter', consumption: 0.8 },
    { name: 'Qua', consumption: 0.7 },
    { name: 'Qui', consumption: 0.9 },
    { name: 'Sex', consumption: 0.5 },
    { name: 'Sáb', consumption: 0.4 },
    { name: 'Dom', consumption: 0.3 },
  ];

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Monitoramento em tempo real do seu ambiente</p>
        </div>
        
        {/* Device Control */}
        <button
          onClick={toggleDevice}
          className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 ${
            deviceStatus?.status === 'on'
              ? 'bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700'
              : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600'
          }`}
        >
          <Power className="w-5 h-5" />
          <span>{deviceStatus?.status === 'on' ? 'Desligar' : 'Ligar'} Purificador</span>
        </button>
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 animate-slide-in-down">
          <div className="flex items-center space-x-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <h3 className="font-semibold text-red-800">Alertas Ativos</h3>
          </div>
          {alerts.map((alert) => (
            <p key={alert.id} className="text-red-700 text-sm">{alert.message}</p>
          ))}
        </div>
      )}

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Air Quality */}
        <div className="card animate-slide-in-right">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Qualidade do Ar</h3>
              <p className="text-sm text-gray-600">Nível de contaminação</p>
            </div>
            <Wind className="w-8 h-8 text-emerald-500" />
          </div>
          
          <div className="flex items-center justify-center mb-4">
            <div className="w-24 h-24">
              <CircularProgressbar
                value={airQuality?.pollution_level || 0}
                text={`${airQuality?.pollution_level || 0}%`}
                styles={buildStyles({
                  textSize: '16px',
                  pathColor: getAirQualityColor(airQuality?.pollution_level || 0),
                  textColor: getAirQualityColor(airQuality?.pollution_level || 0),
                  trailColor: '#e5e7eb',
                })}
              />
            </div>
          </div>
          
          <div className="text-center">
            <p className={`font-semibold ${
              airQuality?.pollution_level < 20 ? 'text-green-600' :
              airQuality?.pollution_level < 40 ? 'text-yellow-600' :
              airQuality?.pollution_level < 60 ? 'text-orange-600' : 'text-red-600'
            }`}>
              {getAirQualityLabel(airQuality?.pollution_level || 0)}
            </p>
          </div>
        </div>

        {/* Temperature */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.1s' }}>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Temperatura</h3>
              <p className="text-sm text-gray-600">Ambiente atual</p>
            </div>
            <Thermometer className="w-8 h-8 text-orange-500" />
          </div>
          
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900 mb-2">
              {airQuality?.temperature || 23}°C
            </p>
            <p className="text-sm text-gray-600">Ideal: 20-25°C</p>
          </div>
        </div>

        {/* Humidity */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.2s' }}>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Umidade</h3>
              <p className="text-sm text-gray-600">Relativa do ar</p>
            </div>
            <Droplets className="w-8 h-8 text-blue-500" />
          </div>
          
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900 mb-2">
              {airQuality?.humidity || 45}%
            </p>
            <p className="text-sm text-gray-600">Ideal: 40-60%</p>
          </div>
        </div>

        {/* Power Consumption */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.3s' }}>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Consumo Atual</h3>
              <p className="text-sm text-gray-600">kW/h em uso</p>
            </div>
            <Zap className="w-8 h-8 text-yellow-500" />
          </div>
          
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900 mb-2">
              {deviceStatus?.power_consumption?.toFixed(2) || '0.00'}
            </p>
            <p className="text-sm text-gray-600">kW/h</p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Consumption Chart */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center space-x-2 mb-6">
            <TrendingUp className="w-6 h-6 text-emerald-500" />
            <h3 className="text-xl font-semibold text-gray-900">Consumo Semanal</h3>
          </div>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={consumptionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="name" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="consumption" 
                  stroke="#22c55e" 
                  fill="url(#colorGradient)" 
                />
                <defs>
                  <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Device Status */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.5s' }}>
          <div className="flex items-center space-x-2 mb-6">
            <Activity className="w-6 h-6 text-emerald-500" />
            <h3 className="text-xl font-semibold text-gray-900">Status do Sistema</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-700">Estado do Purificador</span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                deviceStatus?.status === 'on' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {deviceStatus?.status === 'on' ? 'Ligado' : 'Desligado'}
              </span>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-700">Horas de Funcionamento</span>
              <span className="text-emerald-600 font-semibold">
                {deviceStatus?.running_hours?.toFixed(1) || '0.0'}h
              </span>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-700">Custo Estimado Mensal</span>
              <span className="text-emerald-600 font-semibold">
                R$ {stats.estimated_monthly_cost?.toFixed(2) || '0.00'}
              </span>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-700">Avaliação do Ar</span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                stats.air_quality_rating === 'excelente' ? 'bg-green-100 text-green-800' :
                stats.air_quality_rating === 'boa' ? 'bg-yellow-100 text-yellow-800' :
                stats.air_quality_rating === 'moderada' ? 'bg-orange-100 text-orange-800' :
                'bg-red-100 text-red-800'
              }`}>
                {stats.air_quality_rating || 'Excelente'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;