import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  TrendingUp, 
  DollarSign, 
  Calendar,
  BarChart3,
  PieChart as PieChartIcon,
  Clock,
  Lightbulb
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ConsumoPage = () => {
  const [deviceStatus, setDeviceStatus] = useState(null);
  const [consumptionStats, setConsumptionStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchConsumptionData();
    const interval = setInterval(fetchConsumptionData, 15000); // Update every 15 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchConsumptionData = async () => {
    try {
      const [deviceRes, statsRes] = await Promise.all([
        axios.get(`${API}/device/status`),
        axios.get(`${API}/stats/consumption`)
      ]);

      setDeviceStatus(deviceRes.data);
      setConsumptionStats(statsRes.data);
    } catch (error) {
      console.error('Erro ao carregar dados de consumo:', error);
      toast.error('Erro ao carregar dados de consumo');
    } finally {
      setLoading(false);
    }
  };

  // Generate mock data for charts
  const generateWeeklyData = () => {
    const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    return days.map((day, index) => ({
      day,
      consumption: Math.random() * 2 + 0.5, // 0.5 to 2.5 kW/h
      cost: (Math.random() * 2 + 0.5) * 0.5, // Cost calculation
      hours: Math.random() * 12 + 4 // 4 to 16 hours
    }));
  };

  const generateMonthlyData = () => {
    const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'];
    return months.map(month => ({
      month,
      consumption: Math.random() * 50 + 20, // 20 to 70 kW/h
      cost: (Math.random() * 50 + 20) * 0.5
    }));
  };

  const pieData = [
    { name: 'Purificador', value: 70, color: '#22c55e' },
    { name: 'Standby', value: 15, color: '#eab308' },
    { name: 'Sistema', value: 15, color: '#3b82f6' }
  ];

  const weeklyData = generateWeeklyData();
  const monthlyData = generateMonthlyData();

  const currentHourlyRate = 0.5; // R$ per kW/h
  const currentConsumption = deviceStatus?.power_consumption || 0;
  const efficiencyScore = Math.max(0, 100 - (currentConsumption * 10));

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="loading-spinner mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dados de consumo...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      
      {/* Header */}
      <div className="flex items-center space-x-4 mb-8">
        <div className="p-3 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl">
          <Zap className="w-8 h-8 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Monitoramento de Consumo</h1>
          <p className="text-gray-600">Análise detalhada do consumo energético e custos</p>
        </div>
      </div>

      {/* Current Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Current Consumption */}
        <div className="card animate-slide-in-right">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Consumo Atual</h3>
              <p className="text-sm text-gray-600">kW/h em tempo real</p>
            </div>
            <Zap className="w-8 h-8 text-yellow-500" />
          </div>
          
          <div className="flex items-center justify-center mb-4">
            <div className="w-20 h-20">
              <CircularProgressbar
                value={(currentConsumption / 2) * 100} // Assuming max 2 kW/h
                text={`${currentConsumption.toFixed(2)}`}
                styles={buildStyles({
                  textSize: '12px',
                  pathColor: currentConsumption > 1 ? '#ef4444' : currentConsumption > 0.5 ? '#eab308' : '#22c55e',
                  textColor: '#374151',
                  trailColor: '#e5e7eb',
                })}
              />
            </div>
          </div>
          
          <div className="text-center">
            <p className="text-sm text-gray-600">kW/h</p>
            <p className={`text-xs font-medium ${
              currentConsumption > 1 ? 'text-red-600' : 
              currentConsumption > 0.5 ? 'text-yellow-600' : 'text-green-600'
            }`}>
              {currentConsumption > 1 ? 'Alto' : currentConsumption > 0.5 ? 'Moderado' : 'Baixo'}
            </p>
          </div>
        </div>

        {/* Daily Cost */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.1s' }}>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Custo Diário</h3>
              <p className="text-sm text-gray-600">Estimativa atual</p>
            </div>
            <DollarSign className="w-8 h-8 text-green-500" />
          </div>
          
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900 mb-2">
              R$ {(currentConsumption * 24 * currentHourlyRate).toFixed(2)}
            </p>
            <p className="text-sm text-gray-600">
              Taxa: R$ {currentHourlyRate}/kW/h
            </p>
          </div>
        </div>

        {/* Running Hours */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.2s' }}>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Horas Ativas</h3>
              <p className="text-sm text-gray-600">Hoje</p>
            </div>
            <Clock className="w-8 h-8 text-blue-500" />
          </div>
          
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900 mb-2">
              {deviceStatus?.running_hours?.toFixed(1) || '0.0'}h
            </p>
            <p className="text-sm text-gray-600">
              de 24h totais
            </p>
          </div>
        </div>

        {/* Efficiency Score */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.3s' }}>
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="font-semibold text-gray-900 mb-1">Eficiência</h3>
              <p className="text-sm text-gray-600">Score atual</p>
            </div>
            <Lightbulb className="w-8 h-8 text-emerald-500" />
          </div>
          
          <div className="flex items-center justify-center mb-4">
            <div className="w-20 h-20">
              <CircularProgressbar
                value={efficiencyScore}
                text={`${efficiencyScore.toFixed(0)}%`}
                styles={buildStyles({
                  textSize: '12px',
                  pathColor: efficiencyScore > 80 ? '#22c55e' : efficiencyScore > 60 ? '#eab308' : '#ef4444',
                  textColor: '#374151',
                  trailColor: '#e5e7eb',
                })}
              />
            </div>
          </div>
          
          <div className="text-center">
            <p className={`text-sm font-medium ${
              efficiencyScore > 80 ? 'text-green-600' : 
              efficiencyScore > 60 ? 'text-yellow-600' : 'text-red-600'
            }`}>
              {efficiencyScore > 80 ? 'Excelente' : efficiencyScore > 60 ? 'Bom' : 'Pode Melhorar'}
            </p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Weekly Consumption */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.4s' }}>
          <div className="flex items-center space-x-2 mb-6">
            <BarChart3 className="w-6 h-6 text-yellow-500" />
            <h3 className="text-xl font-semibold text-gray-900">Consumo Semanal</h3>
          </div>
          
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="day" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: 'none',
                    borderRadius: '12px',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                  }}
                  formatter={(value, name) => {
                    if (name === 'consumption') return [`${value.toFixed(2)} kW/h`, 'Consumo'];
                    if (name === 'cost') return [`R$ ${value.toFixed(2)}`, 'Custo'];
                    return [value, name];
                  }}
                />
                <Bar dataKey="consumption" fill="url(#consumptionGradient)" radius={[4, 4, 0, 0]} />
                <defs>
                  <linearGradient id="consumptionGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#eab308" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.6}/>
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Distribution Pie Chart */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.5s' }}>
          <div className="flex items-center space-x-2 mb-6">
            <PieChartIcon className="w-6 h-6 text-yellow-500" />
            <h3 className="text-xl font-semibold text-gray-900">Distribuição do Consumo</h3>
          </div>
          
          <div className="flex items-center h-64">
            <div className="w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => [`${value}%`, 'Percentual']}
                    contentStyle={{
                      backgroundColor: 'rgba(255, 255, 255, 0.95)',
                      border: 'none',
                      borderRadius: '12px',
                      boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            <div className="w-1/2 space-y-3">
              {pieData.map((item, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div 
                    className="w-4 h-4 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  ></div>
                  <div>
                    <p className="font-medium text-gray-900">{item.name}</p>
                    <p className="text-sm text-gray-600">{item.value}%</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Trend */}
      <div className="card animate-slide-in-right" style={{ animationDelay: '0.6s' }}>
        <div className="flex items-center space-x-2 mb-6">
          <TrendingUp className="w-6 h-6 text-yellow-500" />
          <h3 className="text-xl font-semibold text-gray-900">Tendência Mensal</h3>
        </div>
        
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  border: 'none',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)'
                }}
                formatter={(value, name) => {
                  if (name === 'consumption') return [`${value.toFixed(1)} kW/h`, 'Consumo'];
                  if (name === 'cost') return [`R$ ${value.toFixed(2)}`, 'Custo'];
                  return [value, name];
                }}
              />
              <Area 
                type="monotone" 
                dataKey="consumption" 
                stroke="#eab308" 
                fill="url(#monthlyGradient)"
                strokeWidth={2}
              />
              <Area 
                type="monotone" 
                dataKey="cost" 
                stroke="#22c55e" 
                fill="url(#costGradient)"
                strokeWidth={2}
              />
              <defs>
                <linearGradient id="monthlyGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#eab308" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#eab308" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="costGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                </linearGradient>
              </defs>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Statistics and Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Consumption Statistics */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.7s' }}>
          <h3 className="text-xl font-semibold text-gray-900 mb-6">Estatísticas de Consumo</h3>
          
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-700">Consumo Semanal</span>
              <span className="text-yellow-600 font-semibold">
                {consumptionStats.total_weekly_consumption || '0.00'} kW/h
              </span>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-700">Média Diária</span>
              <span className="text-yellow-600 font-semibold">
                {consumptionStats.average_daily_consumption?.toFixed(2) || '0.00'} kW/h
              </span>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-700">Custo Estimado Mensal</span>
              <span className="text-green-600 font-semibold">
                R$ {consumptionStats.estimated_monthly_cost?.toFixed(2) || '0.00'}
              </span>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-700">Economia Potencial</span>
              <span className="text-emerald-600 font-semibold">
                R$ {((consumptionStats.estimated_monthly_cost || 0) * 0.15).toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Energy Saving Tips */}
        <div className="card animate-slide-in-right" style={{ animationDelay: '0.8s' }}>
          <h3 className="text-xl font-semibold text-gray-900 mb-6">Dicas de Economia</h3>
          
          <div className="space-y-4">
            <div className="flex items-start space-x-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
              <Lightbulb className="w-5 h-5 text-emerald-500 mt-0.5" />
              <div>
                <p className="font-medium text-emerald-800">Modo Automático</p>
                <p className="text-sm text-emerald-700">Use o modo automático para otimizar o consumo baseado na qualidade do ar.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <Calendar className="w-5 h-5 text-blue-500 mt-0.5" />
              <div>
                <p className="font-medium text-blue-800">Agendamento Inteligente</p>
                <p className="text-sm text-blue-700">Configure horários de funcionamento para reduzir custos em horários de pico.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <BarChart3 className="w-5 h-5 text-yellow-500 mt-0.5" />
              <div>
                <p className="font-medium text-yellow-800">Monitoramento Regular</p>
                <p className="text-sm text-yellow-700">Acompanhe o consumo diariamente para identificar padrões de uso.</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
              <Zap className="w-5 h-5 text-purple-500 mt-0.5" />
              <div>
                <p className="font-medium text-purple-800">Manutenção Preventiva</p>
                <p className="text-sm text-purple-700">Mantenha os filtros limpos para máxima eficiência energética.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsumoPage;