import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  MapPin, 
  Car, 
  User, 
  LogOut,
  Activity,
  BarChart3,
  Shield,
  Clock,
  TrendingUp,
  Bell
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ref, onValue, query, orderByChild, limitToLast } from 'firebase/database';
import { rtdb } from '../services/firebase';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, userData } = useAuth();
  const [stats, setStats] = useState({
    totalSpaces: 0,
    availableSpaces: 0,
    occupiedSpaces: 0,
    myReservations: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  // Escuchar cambios en tiempo real de los bloques
  useEffect(() => {
    const blocksRef = ref(rtdb, 'parking/blocks');
    
    const unsubscribe = onValue(blocksRef, (snapshot) => {
      if (snapshot.exists()) {
        const blocks = snapshot.val();
        calculateStats(blocks);
        setLastUpdate(new Date());
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Escuchar actividad reciente en tiempo real
  useEffect(() => {
    if (!user) return;

    const gateLogsRef = ref(rtdb, 'gate_logs');
    const recentLogsQuery = query(gateLogsRef, orderByChild('timestamp'), limitToLast(10));
    
    const unsubscribe = onValue(recentLogsQuery, (snapshot) => {
      if (snapshot.exists()) {
        const logs = snapshot.val();
        const userLogs = Object.entries(logs)
          .map(([id, log]) => ({ id, ...log }))
          .filter(log => log.userId === user.uid)
          .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
          .slice(0, 5);
        
        setRecentActivity(userLogs);
      }
    });

    return () => unsubscribe();
  }, [user]);

  // Escuchar si el usuario tiene algún espacio ocupado
  useEffect(() => {
    if (!user) return;

    const blocks = ['block_18', 'block_19', 'block_20'];
    const floors = ['floor_1', 'floor_2', 'floor_3'];

    const unsubscribes = [];

    blocks.forEach(blockId => {
      floors.forEach(floorId => {
        const cellsRef = ref(rtdb, `parking/blocks/${blockId}/floors/${floorId}/cells`);
        
        const unsubscribe = onValue(cellsRef, (snapshot) => {
          if (snapshot.exists()) {
            const cells = snapshot.val();
            
            // Buscar si el usuario tiene alguna celda
            Object.entries(cells).forEach(([cellId, cellData]) => {
              if (cellData.userId === user.uid) {
                // Usuario tiene un espacio - mostrar notificación si es relevante
                console.log('Usuario tiene espacio en:', cellId);
              }
            });
          }
        });

        unsubscribes.push(unsubscribe);
      });
    });

    return () => {
      unsubscribes.forEach(unsub => unsub());
    };
  }, [user]);

  const calculateStats = (blocks) => {
    let total = 0;
    let available = 0;

    Object.values(blocks || {}).forEach(block => {
      Object.values(block.floors || {}).forEach(floor => {
        Object.values(floor.cells || {}).forEach(cell => {
          total++;
          if (cell.estado === 'libre') {
            available++;
          }
        });
      });
    });

    setStats({
      totalSpaces: total,
      availableSpaces: available,
      occupiedSpaces: total - available,
      myReservations: 0
    });
  };

  const occupancyPercentage = stats.totalSpaces > 0 
    ? Math.round((stats.occupiedSpaces / stats.totalSpaces) * 100) 
    : 0;

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffInSeconds = Math.floor((now - time) / 1000);

    if (diffInSeconds < 60) return 'Hace unos segundos';
    if (diffInSeconds < 3600) return `Hace ${Math.floor(diffInSeconds / 60)} minutos`;
    if (diffInSeconds < 86400) return `Hace ${Math.floor(diffInSeconds / 3600)} horas`;
    return `Hace ${Math.floor(diffInSeconds / 86400)} días`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header de Bienvenida */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">
              ¡Bienvenido, {userData?.firstName || user?.email?.split('@')[0]}! 👋
            </h1>
            <p className="text-purple-100">
              {new Date().toLocaleDateString('es-CO', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-purple-200 mb-1">Última actualización</p>
            <p className="font-bold flex items-center gap-2 justify-end">
              <Clock className="w-4 h-4 animate-pulse" />
              {lastUpdate.toLocaleTimeString('es-CO')}
            </p>
          </div>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total de Espacios */}
        <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <MapPin className="w-6 h-6 text-purple-600" />
            </div>
            <span className="text-3xl font-bold text-purple-600">{stats.totalSpaces}</span>
          </div>
          <h3 className="text-gray-600 font-medium">Total de Espacios</h3>
        </div>

        {/* Disponibles */}
        <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-green-600" />
            </div>
            <span className="text-3xl font-bold text-green-600 animate-pulse">{stats.availableSpaces}</span>
          </div>
          <h3 className="text-gray-600 font-medium">Disponibles Ahora</h3>
        </div>

        {/* Ocupados */}
        <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <Car className="w-6 h-6 text-red-600" />
            </div>
            <span className="text-3xl font-bold text-red-600">{stats.occupiedSpaces}</span>
          </div>
          <h3 className="text-gray-600 font-medium">Ocupados</h3>
        </div>

        {/* Ocupación */}
        <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-xl transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-blue-600" />
            </div>
            <span className="text-3xl font-bold text-blue-600">{occupancyPercentage}%</span>
          </div>
          <h3 className="text-gray-600 font-medium">Ocupación</h3>
        </div>
      </div>

      {/* Accesos Rápidos */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Accesos Rápidos</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Buscar Parqueo */}
          <button
            onClick={() => navigate('/map')}
            className="p-6 bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl group"
          >
            <MapPin className="w-8 h-8 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-bold text-lg mb-1">Buscar Parqueo</h3>
            <p className="text-sm text-purple-100">Encuentra un espacio disponible</p>
          </button>

          {/* Mis Vehículos */}
          <button
            onClick={() => navigate('/profile')}
            className="p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all shadow-lg hover:shadow-xl group"
          >
            <Car className="w-8 h-8 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-bold text-lg mb-1">Mis Vehículos</h3>
            <p className="text-sm text-blue-100">Gestiona tus vehículos</p>
          </button>

          {/* ¿Dónde Parqueé? */}
          <button
            onClick={() => navigate('/find-my-car')}
            className="p-6 bg-gradient-to-br from-indigo-500 to-indigo-600 text-white rounded-xl hover:from-indigo-600 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl group"
          >
            <MapPin className="w-8 h-8 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-bold text-lg mb-1">¿Dónde Parqueé?</h3>
            <p className="text-sm text-indigo-100">Encuentra tu vehículo</p>
          </button>

          {/* Salir del Parqueadero */}
          <button
            onClick={() => navigate('/checkout')}
            className="p-6 bg-gradient-to-br from-red-500 to-orange-500 text-white rounded-xl hover:from-red-600 hover:to-orange-600 transition-all shadow-lg hover:shadow-xl group"
          >
            <LogOut className="w-8 h-8 mb-3 group-hover:scale-110 transition-transform" />
            <h3 className="font-bold text-lg mb-1">Salir</h3>
            <p className="text-sm text-red-100">Liberar mi espacio</p>
          </button>

          {/* Control de Puertas (solo admin) */}
          {userData?.role === 'admin' && (
            <button
              onClick={() => navigate('/gates')}
              className="p-6 bg-gradient-to-br from-yellow-500 to-yellow-600 text-white rounded-xl hover:from-yellow-600 hover:to-yellow-700 transition-all shadow-lg hover:shadow-xl group"
            >
              <Shield className="w-8 h-8 mb-3 group-hover:scale-110 transition-transform" />
              <h3 className="font-bold text-lg mb-1">Control de Puertas</h3>
              <p className="text-sm text-yellow-100">Gestionar accesos</p>
            </button>
          )}
        </div>
      </div>

      {/* Actividad Reciente - ACTUALIZACIÓN EN TIEMPO REAL */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Clock className="w-6 h-6 text-purple-600" />
            Actividad Reciente
          </h2>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>En vivo</span>
          </div>
        </div>

        <div className="space-y-4">
          {recentActivity.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Activity className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No hay actividad reciente</p>
              <p className="text-sm mt-1">Tus reservas y movimientos aparecerán aquí</p>
            </div>
          ) : (
            recentActivity.map((activity) => (
              <div 
                key={activity.id}
                className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                  activity.action === 'exit' 
                    ? 'bg-red-100 text-red-600' 
                    : 'bg-green-100 text-green-600'
                }`}>
                  {activity.action === 'exit' ? <LogOut className="w-6 h-6" /> : <MapPin className="w-6 h-6" />}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">
                    {activity.action === 'exit' ? 'Salida del parqueadero' : 'Entrada al parqueadero'}
                  </p>
                  <p className="text-sm text-gray-600">
                    {activity.cellId} - {activity.blockId?.replace('_', ' ').toUpperCase()}
                    {activity.duration && ` • ${activity.duration}`}
                  </p>
                </div>
                <span className="text-xs text-gray-500">
                  {formatTimeAgo(activity.timestamp)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Gráfico de Ocupación en Tiempo Real */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Ocupación en Tiempo Real</h2>
          <div className="flex items-center gap-2 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            Actualizando
          </div>
        </div>
        
        <div className="space-y-4">
          {/* Barra de progreso general */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-700">Ocupación General</span>
              <span className="text-sm font-bold text-gray-900">{occupancyPercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <div 
                className={`h-4 rounded-full transition-all duration-1000 ease-out ${
                  occupancyPercentage > 80 ? 'bg-red-500' :
                  occupancyPercentage > 50 ? 'bg-yellow-500' :
                  'bg-green-500'
                }`}
                style={{ width: `${occupancyPercentage}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;