import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  TrendingUp, 
  Filter,
  Building // ✅ AGREGAR ESTA IMPORTACIÓN
} from 'lucide-react';
import { ref, query, orderByChild, get } from 'firebase/database';
import { rtdb } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ParkingHistory = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('week');
  const [stats, setStats] = useState({
    totalVisits: 0,
    totalTime: 0,
    favoriteSpot: null,
    averageDuration: 0
  });

  useEffect(() => {
    if (user) {
      loadParkingHistory();
    }
  }, [user, filter]);

  const loadParkingHistory = async () => {
    try {
      setLoading(true);
      
      const gateLogsRef = ref(rtdb, 'gate_logs');
      const snapshot = await get(gateLogsRef);
      
      if (snapshot.exists()) {
        const logs = snapshot.val();
        const userLogs = Object.entries(logs)
          .map(([id, log]) => ({ id, ...log }))
          .filter(log => log.userId === user.uid && log.action === 'exit')
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        const now = new Date();
        let filtered = userLogs;

        if (filter === 'week') {
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          filtered = userLogs.filter(log => new Date(log.timestamp) >= weekAgo);
        } else if (filter === 'month') {
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          filtered = userLogs.filter(log => new Date(log.timestamp) >= monthAgo);
        }

        setHistory(filtered);
        calculateStats(filtered);
      } else {
        setHistory([]);
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al cargar historial');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (logs) => {
    if (logs.length === 0) {
      setStats({ totalVisits: 0, totalTime: 0, favoriteSpot: null, averageDuration: 0 });
      return;
    }

    const totalVisits = logs.length;
    
    const spotCount = {};
    logs.forEach(log => {
      const spot = log.cellId;
      spotCount[spot] = (spotCount[spot] || 0) + 1;
    });
    
    const favoriteSpot = Object.keys(spotCount).length > 0 
      ? Object.keys(spotCount).reduce((a, b) => spotCount[a] > spotCount[b] ? a : b)
      : null;

    setStats({
      totalVisits,
      totalTime: 0,
      favoriteSpot,
      averageDuration: 0
    });
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('es-CO', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="text-center py-12">
          <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando historial...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Estadísticas Resumen */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <TrendingUp className="w-8 h-8" />
            <span className="text-4xl font-bold">{stats.totalVisits}</span>
          </div>
          <p className="text-purple-100">Visitas Totales</p>
        </div>

        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <MapPin className="w-8 h-8" />
            <span className="text-2xl font-bold">{stats.favoriteSpot || 'N/A'}</span>
          </div>
          <p className="text-blue-100">Espacio Favorito</p>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <Clock className="w-8 h-8" />
            <span className="text-3xl font-bold">{history.length}</span>
          </div>
          <p className="text-green-100">Últimas Salidas</p>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <div className="flex items-center gap-4">
          <Filter className="w-5 h-5 text-gray-600" />
          <div className="flex gap-2">
            {['week', 'month', 'all'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filter === f
                    ? 'bg-purple-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {f === 'week' ? 'Última Semana' : f === 'month' ? 'Último Mes' : 'Todo'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lista de Historial */}
      <div className="bg-white rounded-xl shadow-md">
        <div className="p-6 border-b">
          <h3 className="text-xl font-bold text-gray-900">Historial de Parqueo</h3>
        </div>

        {history.length === 0 ? (
          <div className="text-center py-16 text-gray-500">
            <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-medium mb-2">Sin historial</p>
            <p className="text-sm">No hay registros para el período seleccionado</p>
          </div>
        ) : (
          <div className="divide-y">
            {history.map((log) => (
              <div key={log.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold text-lg text-gray-900">
                          Celda {log.cellId}
                        </h4>
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded">
                          Completado
                        </span>
                      </div>
                      <div className="space-y-1 text-sm text-gray-600">
                        <p className="flex items-center gap-2">
                          <Building className="w-4 h-4" />
                          {log.blockId?.replace('_', ' ').toUpperCase()} - {log.floorId?.replace('floor_', 'Piso ')}
                        </p>
                        <p className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          Duración: {log.duration || 'N/A'}
                        </p>
                        <p className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          {formatDate(log.timestamp)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ParkingHistory;