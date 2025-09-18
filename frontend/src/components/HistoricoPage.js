import React, { useState, useEffect } from 'react';
import { 
  History, 
  Calendar, 
  Filter, 
  Download,
  TrendingUp,
  TrendingDown,
  Wind,
  Zap,
  Search,
  RefreshCw
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HistoricoPage = () => {
  const [historicalData, setHistoricalData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('7d');
  const [dataType, setDataType] = useState('air_quality');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchHistoricalData();
  }, []);

  useEffect(() => {
    filterData();
  }, [historicalData, dateRange, dataType, searchTerm]);

  const fetchHistoricalData = async () => {
    setLoading(true);
    try {
      // Generate mock historical data since we don't have real historical endpoints
      const mockData = generateMockHistoricalData();
      setHistoricalData(mockData);
    } catch (error) {
      console.error('Erro ao carregar histórico:', error);
      toast.error('Erro ao carregar dados históricos');
    } finally {
      setLoading(false);
    }
  };

  const generateMockHistoricalData = () => {
    const data = [];
    const now = new Date();
    
    // Generate data for the last 30 days
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      
      // Generate realistic variations
      const baseAirQuality = 25 + Math.sin(i * 0.1) * 15;
      const baseConsumption = 0.8 + Math.sin(i * 0.15) * 0.3;
      const baseTemperature = 23 + Math.sin(i * 0.08) * 3;
      const baseHumidity = 45 + Math.sin(i * 0.12) * 10;
      
      data.push({
        date: date.toISOString().split('T')[0],
        displayDate: date.toLocaleDateString('pt-BR'),
        time: date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        air_quality: Math.max(0, Math.min(100, baseAirQuality + (Math.random() - 0.5) * 10)),
        consumption: Math.max(0, baseConsumption + (Math.random() - 0.5) * 0.4),
        temperature: baseTemperature + (Math.random() - 0.5) * 2,
        humidity: Math.max(20, Math.min(80, baseHumidity + (Math.random() - 0.5) * 8)),
        device_status: Math.random() > 0.3 ? 'on' : 'off',
        cost: (baseConsumption + (Math.random() - 0.5) * 0.4) * 0.5 * 24
      });
    }
    
    return data.reverse();
  };

  const filterData = () => {
    let filtered = [...historicalData];
    
    // Filter by date range
    const now = new Date();
    let startDate;
    
    switch (dateRange) {
      case '1d':
        startDate = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }
    
    filtered = filtered.filter(item => new Date(item.date) >= startDate);
    
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(item => 
        item.displayDate.includes(searchTerm) ||
        item.device_status.includes(searchTerm.toLowerCase())
      );
    }
    
    setFilteredData(filtered);
  };

  const getAverageValue = (field) => {
    if (filteredData.length === 0) return 0;
    const sum = filteredData.reduce((acc, item) => acc + item[field], 0);
    return (sum / filteredData.length).toFixed(1);
  };

  const getTrend = (field) => {
    if (filteredData.length < 2) return 'stable';
    const firstHalf = filteredData.slice(0, Math.floor(filteredData.length / 2));
    const secondHalf = filteredData.slice(Math.floor(filteredData.length / 2));
    
    const firstAvg = firstHalf.reduce((acc, item) => acc + item[field], 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((acc, item) => acc + item[field], 0) / secondHalf.length;
    
    const difference = secondAvg - firstAvg;
    if (Math.abs(difference) < 2) return 'stable';
    return difference > 0 ? 'up' : 'down';
  };

  const exportData = () => {
    const csvContent = [
      ['Data', 'Qualidade do Ar (%)', 'Consumo (kW/h)', 'Temperatura (°C)', 'Umidade (%)', 'Status', 'Custo (R$)'],
      ...filteredData.map(item => [
        item.displayDate,
        item.air_quality.toFixed(1),
        item.consumption.toFixed(2),
        item.temperature.toFixed(1),
        item.humidity.toFixed(1),
        item.device_status === 'on' ? 'Ligado' : 'Desligado',
        item.cost.toFixed(2)
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `historico_air_vital_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Dados exportados com sucesso!');
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando histórico...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl">
            <History className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Histórico de Dados</h1>
            <p className="text-gray-600">Análise temporal dos dados coletados pelo sistema</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={fetchHistoricalData}
            className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Atualizar</span>
          </button>
          
          <button
            onClick={exportData}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-xl hover:from-indigo-600 hover:to-purple-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Exportar</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card animate-slide-in-down">
        <div className="flex flex-wrap items-center justify-between gap-4">
          
          {/* Date Range Filter */}
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-indigo-500" />
            <span className="font-medium text-gray-700">Período:</span>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="1d">Último dia</option>
              <option value="7d">Últimos 7 dias</option>
              <option value="30d">Últimos 30 dias</option>
            </select>
          </div>

          {/* Data Type Filter */}
          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-indigo-500" />
            <span className="font-medium text-gray-700">Dados:</span>
            <select
              value={dataType}
              onChange={(e) => setDataType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="air_quality">Qualidade do Ar</option>
              <option value="consumption">Consumo</option>
              <option value="temperature">Temperatura</option>
              <option value="humidity">Umidade</option>
            </select>
          </div>

          {/* Search */}
          <div className="flex items-center space-x-2 flex-1 max-w-xs">
            <Search className="w-5 h-5 text-indigo-500" />
            <input
              type="text"
              placeholder="Buscar por data..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Air Quality Average */}
        <div className="card animate-slide-in-right">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Qualidade Média</h3>
              <p className="text-sm text-gray-600">Contaminação do ar</p>
            </div>
            <div className="flex items-center space-x-1">
              <Wind className="w-5 h-5 text-emerald-500" />
              {getTrend('air_quality') === 'up' && <TrendingUp className="w-4 h-4 text-red-500" />}
              {getTrend('air_quality') === 'down' && <TrendingDown className="w-4 h-4 text-green-500" />}
            </div>
          </div>
          
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900 mb-1">
              {getAverageValue('air_quality')}%
            </p>
            <p className={`text-sm font-medium ${
              parseFloat(getAverageValue('air_quality')) < 20 ? 'text-green-600' :
              parseFloat(getAverageValue('air_quality')) < 40 ? 'text-yellow-600' :
              parseFloat(getAverageValue('air_quality')) < 60 ? 'text-orange-600' : 'text-red-600'
            }`}>
              {parseFloat(getAverageValue('air_quality')) < 20 ? 'Excelente' :
               parseFloat(getAverageValue('air_quality')) < 40 ? 'Boa' :
               parseFloat(getAverageValue('air_quality')) < 60 ? 'Moderada' : 'Ruim'}
            </p>
          </div>
        </div>

        {/* Consumption Average */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.1s' }}>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Consumo Médio</h3>
              <p className="text-sm text-gray-600">kW/h por dia</p>
            </div>
            <div className="flex items-center space-x-1">
              <Zap className="w-5 h-5 text-yellow-500" />
              {getTrend('consumption') === 'up' && <TrendingUp className="w-4 h-4 text-red-500" />}
              {getTrend('consumption') === 'down' && <TrendingDown className="w-4 h-4 text-green-500" />}
            </div>
          </div>
          
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900 mb-1">
              {getAverageValue('consumption')}
            </p>
            <p className="text-sm text-gray-600">kW/h</p>
          </div>
        </div>

        {/* Temperature Average */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.2s' }}>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Temperatura Média</h3>
              <p className="text-sm text-gray-600">Ambiente</p>
            </div>
            <div className="flex items-center space-x-1">
              <span className="text-orange-500">°C</span>
              {getTrend('temperature') === 'up' && <TrendingUp className="w-4 h-4 text-red-500" />}
              {getTrend('temperature') === 'down' && <TrendingDown className="w-4 h-4 text-blue-500" />}
            </div>
          </div>
          
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900 mb-1">
              {getAverageValue('temperature')}°C
            </p>
            <p className="text-sm text-gray-600">Celsius</p>
          </div>
        </div>

        {/* Humidity Average */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.3s' }}>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Umidade Média</h3>
              <p className="text-sm text-gray-600">Relativa do ar</p>
            </div>
            <div className="flex items-center space-x-1">
              <span className="text-blue-500">%</span>
              {getTrend('humidity') === 'up' && <TrendingUp className="w-4 h-4 text-blue-500" />}
              {getTrend('humidity') === 'down' && <TrendingDown className="w-4 h-4 text-orange-500" />}
            </div>
          </div>
          
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900 mb-1">
              {getAverageValue('humidity')}%
            </p>
            <p className="text-sm text-gray-600">Umidade</p>
          </div>
        </div>
      </div>

      {/* Historical Chart */}
      <div className="card animate-slide-in-right" style={{ animationDelay: '0.4s' }}>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-900">
            Histórico de {
              dataType === 'air_quality' ? 'Qualidade do Ar' :
              dataType === 'consumption' ? 'Consumo' :
              dataType === 'temperature' ? 'Temperatura' :
              'Umidade'
            }
          </h3>
          
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <span>{filteredData.length} registros</span>
          </div>
        </div>
        
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={filteredData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="displayDate" 
                stroke="#6b7280"
                tick={{ fontSize: 12 }}
                angle={-45}
                textAnchor="end"
                height={60}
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
                formatter={(value, name) => {
                  if (dataType === 'air_quality') return [`${value.toFixed(1)}%`, 'Qualidade do Ar'];
                  if (dataType === 'consumption') return [`${value.toFixed(2)} kW/h`, 'Consumo'];
                  if (dataType === 'temperature') return [`${value.toFixed(1)}°C`, 'Temperatura'];
                  if (dataType === 'humidity') return [`${value.toFixed(1)}%`, 'Umidade'];
                  return [value, name];
                }}
              />
              <Area 
                type="monotone" 
                dataKey={dataType} 
                stroke={
                  dataType === 'air_quality' ? '#ef4444' :
                  dataType === 'consumption' ? '#eab308' :
                  dataType === 'temperature' ? '#f59e0b' :
                  '#3b82f6'
                }
                fill={`url(#${dataType}Gradient)`}
                strokeWidth={2}
              />
              <defs>
                <linearGradient id={`${dataType}Gradient`} x1="0" y1="0" x2="0" y2="1">
                  <stop 
                    offset="5%" 
                    stopColor={
                      dataType === 'air_quality' ? '#ef4444' :
                      dataType === 'consumption' ? '#eab308' :
                      dataType === 'temperature' ? '#f59e0b' :
                      '#3b82f6'
                    } 
                    stopOpacity={0.3}
                  />
                  <stop 
                    offset="95%" 
                    stopColor={
                      dataType === 'air_quality' ? '#ef4444' :
                      dataType === 'consumption' ? '#eab308' :
                      dataType === 'temperature' ? '#f59e0b' :
                      '#3b82f6'
                    } 
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Data Table */}
      <div className="card animate-slide-in-right" style={{ animationDelay: '0.5s' }}>
        <h3 className="text-xl font-semibold text-gray-900 mb-6">Registros Detalhados</h3>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Data</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Qualidade do Ar</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Consumo</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Temperatura</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Umidade</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.slice(0, 10).map((item, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4 text-gray-900">{item.displayDate}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      item.air_quality < 20 ? 'bg-green-100 text-green-800' :
                      item.air_quality < 40 ? 'bg-yellow-100 text-yellow-800' :
                      item.air_quality < 60 ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {item.air_quality.toFixed(1)}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-900">{item.consumption.toFixed(2)} kW/h</td>
                  <td className="py-3 px-4 text-gray-900">{item.temperature.toFixed(1)}°C</td>
                  <td className="py-3 px-4 text-gray-900">{item.humidity.toFixed(1)}%</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      item.device_status === 'on' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {item.device_status === 'on' ? 'Ligado' : 'Desligado'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredData.length > 10 && (
            <div className="text-center py-4 text-gray-600 text-sm">
              Mostrando 10 de {filteredData.length} registros. Use o botão "Exportar" para ver todos os dados.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HistoricoPage;