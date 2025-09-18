import React, { useState, useEffect } from 'react';
import { 
  Wind, 
  Thermometer, 
  Droplets, 
  Eye,
  TrendingUp,
  TrendingDown,
  Minus,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AmbientePage = () => {
  const [airQuality, setAirQuality] = useState(null);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAmbientData();
    const interval = setInterval(fetchAmbientData, 10000); // Update every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchAmbientData = async () => {
    try {
      const [airRes, historyRes, statsRes] = await Promise.all([
        axios.get(`${API}/air-quality`),
        axios.get(`${API}/air-quality/history`),
        axios.get(`${API}/stats/air-quality`)
      ]);

      setAirQuality(airRes.data);
      setHistory(historyRes.data);
      setStats(statsRes.data);
    } catch (error) {
      console.error('Erro ao carregar dados do ambiente:', error);
      toast.error('Erro ao carregar dados do ambiente');
    } finally {
      setLoading(false);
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

  const getAirQualityDescription = (level) => {
    if (level < 20) return 'O ar está em condições excelentes. Ambiente seguro para todos.';
    if (level < 40) return 'Qualidade do ar boa. Pequenos níveis de contaminação detectados.';
    if (level < 60) return 'Qualidade moderada. Recomenda-se ligar o purificador.';
    return 'Qualidade ruim! Purificador deve ser ativado imediatamente.';
  };

  const getTrendIcon = (currentLevel, avgLevel) => {
    if (currentLevel > avgLevel + 5) return <TrendingUp className="w-4 h-4 text-red-500" />;
    if (currentLevel < avgLevel - 5) return <TrendingDown className="w-4 h-4 text-green-500" />;
    return <Minus className="w-4 h-4 text-gray-500" />;
  };

  // Generate mock historical data for chart
  const generateChartData = () => {
    const data = [];
    const now = new Date();
    
    for (let i = 23; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 60 * 60 * 1000);
      const baseLevel = airQuality?.pollution_level || 25;
      const variation = (Math.random() - 0.5) * 20;
      
      data.push({
        time: time.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        pollution: Math.max(0, Math.min(100, baseLevel + variation)),
        temperature: (airQuality?.temperature || 23) + (Math.random() - 0.5) * 4,
        humidity: (airQuality?.humidity || 45) + (Math.random() - 0.5) * 10
      });
    }
    
    return data;
  };

  const chartData = generateChartData();

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dados do ambiente...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex items-center space-x-4 mb-8">
        <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl">
          <Wind className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Monitoramento Ambiental</h1>
          <p className="text-gray-600">Dados em tempo real da qualidade do ar e condições ambientais</p>
        </div>
      </div>

      {/* Current Air Quality Status */}
      <div className="card animate-slide-in-down">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-gray-900">Status Atual do Ambiente</h2>
          <div className="flex items-center space-x-2">
            <Eye className="w-5 h-5 text-emerald-500" />
            <span className="text-sm text-gray-600">Monitoramento Ativo</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          
          {/* Air Quality Circle */}
          <div className="text-center">
            <div className="w-32 h-32 mx-auto mb-4">
              <CircularProgressbar
                value={airQuality?.pollution_level || 0}
                text={`${airQuality?.pollution_level || 0}%`}
                styles={buildStyles({
                  textSize: '12px',
                  pathColor: getAirQualityColor(airQuality?.pollution_level || 0),
                  textColor: getAirQualityColor(airQuality?.pollution_level || 0),
                  trailColor: '#e5e7eb',
                  strokeLinecap: 'round',
                })}
              />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Qualidade do Ar</h3>
            <p className={`font-medium ${
              airQuality?.pollution_level < 20 ? 'text-green-600' :
              airQuality?.pollution_level < 40 ? 'text-yellow-600' :
              airQuality?.pollution_level < 60 ? 'text-orange-600' : 'text-red-600'
            }`}>
              {getAirQualityLabel(airQuality?.pollution_level || 0)}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              {getAirQualityDescription(airQuality?.pollution_level || 0)}
            </p>
          </div>

          {/* Temperature */}
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-orange-100 rounded-full flex items-center justify-center">
              <Thermometer className="w-8 h-8 text-orange-500" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Temperatura</h3>
            <p className="text-3xl font-bold text-gray-900">
              {airQuality?.temperature || 23}°C
            </p>
            <p className="text-sm text-gray-600 mt-2">
              {airQuality?.temperature >= 20 && airQuality?.temperature <= 25 ? (
                <span className="text-green-600 flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Ideal
                </span>
              ) : (
                <span className="text-orange-600 flex items-center justify-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  Fora do ideal
                </span>
              )}
            </p>
          </div>

          {/* Humidity */}
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center">
              <Droplets className="w-8 h-8 text-blue-500" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Umidade</h3>
            <p className="text-3xl font-bold text-gray-900">
              {airQuality?.humidity || 45}%
            </p>
            <p className="text-sm text-gray-600 mt-2">
              {airQuality?.humidity >= 40 && airQuality?.humidity <= 60 ? (
                <span className="text-green-600 flex items-center justify-center">
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Ideal
                </span>
              ) : (
                <span className="text-blue-600 flex items-center justify-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {airQuality?.humidity < 40 ? 'Baixa' : 'Alta'}
                </span>
              )}
            </p>
          </div>

          {/* Trend */}
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              {getTrendIcon(airQuality?.pollution_level || 0, stats.average_pollution || 0)}
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Tendência</h3>
            <p className="text-lg font-semibold text-gray-900">
              {(airQuality?.pollution_level || 0) > (stats.average_pollution || 0) + 5 ? 'Piorando' :
               (airQuality?.pollution_level || 0) < (stats.average_pollution || 0) - 5 ? 'Melhorando' :
               'Estável'}
            </p>
            <p className="text-sm text-gray-600 mt-2">
              Média 24h: {stats.average_pollution?.toFixed(1) || '0.0'}%
            </p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Air Quality Trend */}
        <div className="card animate-slide-in-right">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">Qualidade do Ar - Últimas 24h</h3>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="time" 
                  stroke="#6b7280"
                  tick={{ fontSize: 12 }}
                  interval={3}
                />
                <YAxis 
                  stroke="#6b7280"
                  tick={{ fontSize: 12 }}
                  domain={[0, 100]}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                  }}
                  formatter={(value) => [`${value.toFixed(1)}%`, 'Contaminação']}
                />
                <Area 
                  type="monotone" 
                  dataKey="pollution" 
                  stroke="#ef4444" 
                  fill="url(#pollutionGradient)" 
                  strokeWidth={2}
                />
                <defs>
                  <linearGradient id="pollutionGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Temperature & Humidity */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.1s' }}>
          <h3 className="text-xl font-semibold text-gray-900 mb-6">Temperatura e Umidade</h3>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis 
                  dataKey="time" 
                  stroke="#6b7280"
                  tick={{ fontSize: 12 }}
                  interval={3}
                />
                <YAxis 
                  stroke="#6b7280"
                  tick={{ fontSize: 12 }}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="temperature" 
                  stroke="#f59e0b" 
                  strokeWidth={2}
                  dot={{ r: 2 }}
                  name="Temperatura (°C)"
                />
                <Line 
                  type="monotone" 
                  dataKey="humidity" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  dot={{ r: 2 }}
                  name="Umidade (%)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Air Quality Recommendations */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.2s' }}>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recomendações</h3>
          
          <div className="space-y-3">
            {airQuality?.pollution_level >= 50 && (
              <div className="flex items-start space-x-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />
                <div>
                  <p className="font-medium text-red-800">Ação Urgente Necessária</p>
                  <p className="text-sm text-red-700">Active o purificador imediatamente para reduzir a contaminação.</p>
                </div>
              </div>
            )}
            
            {airQuality?.temperature < 20 && (
              <div className="flex items-start space-x-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <Thermometer className="w-5 h-5 text-blue-500 mt-0.5" />
                <div>
                  <p className="font-medium text-blue-800">Temperatura Baixa</p>
                  <p className="text-sm text-blue-700">Considere ajustar a temperatura do ambiente.</p>
                </div>
              </div>
            )}
            
            {airQuality?.humidity < 40 && (
              <div className="flex items-start space-x-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <Droplets className="w-5 h-5 text-yellow-500 mt-0.5" />
                <div>
                  <p className="font-medium text-yellow-800">Umidade Baixa</p>
                  <p className="text-sm text-yellow-700">Use um umidificador para melhorar o conforto.</p>
                </div>
              </div>
            )}
            
            {airQuality?.pollution_level < 20 && airQuality?.temperature >= 20 && airQuality?.temperature <= 25 && airQuality?.humidity >= 40 && airQuality?.humidity <= 60 && (
              <div className="flex items-start space-x-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                <div>
                  <p className="font-medium text-green-800">Ambiente Ideal</p>
                  <p className="text-sm text-green-700">Todas as condições estão dentro dos parâmetros ideais!</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Statistics */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.3s' }}>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Estatísticas</h3>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Avaliação Geral</span>
              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                stats.air_quality_rating === 'excelente' ? 'bg-green-100 text-green-800' :
                stats.air_quality_rating === 'boa' ? 'bg-yellow-100 text-yellow-800' :
                stats.air_quality_rating === 'moderada' ? 'bg-orange-100 text-orange-800' :
                'bg-red-100 text-red-800'
              }`}>
                {stats.air_quality_rating || 'Excelente'}
              </span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Leituras Coletadas</span>
              <span className="font-semibold text-gray-900">{stats.total_readings || 0}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Média de Contaminação</span>
              <span className="font-semibold text-gray-900">{stats.average_pollution?.toFixed(1) || '0.0'}%</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Última Atualização</span>
              <span className="font-semibold text-gray-900">{new Date().toLocaleTimeString('pt-BR')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AmbientePage;