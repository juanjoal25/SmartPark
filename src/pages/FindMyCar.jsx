import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  MapPin, 
  Navigation, 
  Car, 
  Clock,
  Building,
  Layers,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { ref, get } from 'firebase/database';
import { rtdb } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const FindMyCar = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentParking, setCurrentParking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [parkingTime, setParkingTime] = useState('');

  useEffect(() => {
    if (user) {
      findCurrentParking();
    }
  }, [user]);

  useEffect(() => {
    if (currentParking?.occupiedAt) {
      updateParkingTime();
      const interval = setInterval(updateParkingTime, 60000); // Actualizar cada minuto
      return () => clearInterval(interval);
    }
  }, [currentParking]);

  const findCurrentParking = async () => {
    try {
      setLoading(true);
      
      const blocks = ['block_18', 'block_19', 'block_20'];
      const floors = ['floor_1', 'floor_2', 'floor_3'];
      
      let foundParking = null;

      for (const blockId of blocks) {
        for (const floorId of floors) {
          const cellsRef = ref(rtdb, `parking/blocks/${blockId}/floors/${floorId}/cells`);
          const snapshot = await get(cellsRef);
          
          if (snapshot.exists()) {
            const cells = snapshot.val();
            
            for (const [cellId, cellData] of Object.entries(cells)) {
              if (cellData.userId === user.uid && cellData.estado === 'ocupado') {
                foundParking = {
                  blockId,
                  floorId,
                  cellId,
                  ...cellData
                };
                break;
              }
            }
          }
          
          if (foundParking) break;
        }
        if (foundParking) break;
      }

      if (foundParking) {
        setCurrentParking(foundParking);
      } else {
        toast.error('No tienes ningún vehículo estacionado actualmente');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al buscar tu vehículo');
    } finally {
      setLoading(false);
    }
  };

  const updateParkingTime = () => {
    if (!currentParking?.occupiedAt) return;
    
    const startTime = new Date(currentParking.occupiedAt);
    const now = new Date();
    const diff = Math.floor((now - startTime) / 1000); // segundos
    
    const hours = Math.floor(diff / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    
    if (hours > 0) {
      setParkingTime(`${hours}h ${minutes}m`);
    } else {
      setParkingTime(`${minutes} minutos`);
    }
  };

  const handleNavigate = () => {
    if (currentParking) {
      navigate(`/navigate-to-car/${currentParking.blockId}/${currentParking.floorId}/${currentParking.cellId}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-purple-600 to-blue-600">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white font-medium text-lg">Buscando tu vehículo...</p>
        </div>
      </div>
    );
  }

  if (!currentParking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Car className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Sin vehículo estacionado
          </h2>
          <p className="text-gray-600 mb-6">
            Actualmente no tienes ningún vehículo en el parqueadero
          </p>
          <div className="space-y-3">
            <button
              onClick={() => navigate('/map')}
              className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-lg hover:from-purple-700 hover:to-purple-800 transition-colors font-medium"
            >
              Buscar Parqueo
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="w-full px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
            >
              Volver al Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600">
      {/* Header */}
      <div className="bg-white bg-opacity-10 backdrop-blur-md shadow-xl">
        <div className="container mx-auto px-4 py-4">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2 text-white hover:text-purple-200 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Volver</span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          
          {/* Título */}
          <div className="text-center mb-8">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-2xl">
              <Car className="w-12 h-12 text-purple-600" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-2">
              ¡Tu Vehículo Está Aquí! 🎯
            </h1>
            <p className="text-purple-200 text-lg">
              Sigue las instrucciones para encontrarlo
            </p>
          </div>

          {/* Tarjeta de Información Principal */}
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden mb-6">
            {/* Header de la tarjeta */}
            <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-white">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 bg-white bg-opacity-20 rounded-xl flex items-center justify-center">
                    <MapPin className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-purple-100 text-sm">Tu vehículo está en:</p>
                    <h2 className="text-3xl font-bold">Celda {currentParking.cellId}</h2>
                  </div>
                </div>
                <div className="text-center">
                  <div className="w-16 h-16 bg-white bg-opacity-20 rounded-full flex items-center justify-center mb-2">
                    <Clock className="w-8 h-8" />
                  </div>
                  <p className="text-xs text-purple-100">Estacionado hace</p>
                  <p className="font-bold">{parkingTime}</p>
                </div>
              </div>
            </div>

            {/* Detalles de ubicación */}
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-4 p-4 bg-purple-50 rounded-xl">
                <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center">
                  <Building className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600 font-medium">Bloque</p>
                  <p className="text-xl font-bold text-gray-900">
                    {currentParking.blockId?.replace('_', ' ').toUpperCase()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-xl">
                <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Layers className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600 font-medium">Piso</p>
                  <p className="text-xl font-bold text-gray-900">
                    {currentParking.floorId?.replace('floor_', 'Piso ')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 bg-green-50 rounded-xl">
                <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-600 font-medium">Número de Celda</p>
                  <p className="text-xl font-bold text-gray-900">
                    {currentParking.cellId}
                  </p>
                </div>
              </div>

              {currentParking.tipo && (
                <div className="flex items-center gap-4 p-4 bg-yellow-50 rounded-xl">
                  <div className="w-12 h-12 bg-yellow-600 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-600 font-medium">Tipo de Espacio</p>
                    <p className="text-xl font-bold text-gray-900 capitalize">
                      {currentParking.tipo === 'electrico' ? '⚡ Eléctrico' :
                       currentParking.tipo === 'pmr' ? '♿ PMR' :
                       '🚗 Regular'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Instrucciones de Navegación */}
          <div className="bg-white rounded-2xl shadow-2xl p-6 mb-6">
            <h3 className="font-bold text-xl text-gray-900 mb-4 flex items-center gap-2">
              <Navigation className="w-6 h-6 text-purple-600" />
              Cómo llegar a tu vehículo
            </h3>
            <ol className="space-y-4">
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">1</span>
                <div>
                  <p className="font-medium text-gray-900">Dirígete al bloque</p>
                  <p className="text-sm text-gray-600">{currentParking.blockId?.replace('_', ' ').toUpperCase()}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">2</span>
                <div>
                  <p className="font-medium text-gray-900">Sube al piso indicado</p>
                  <p className="text-sm text-gray-600">{currentParking.floorId?.replace('floor_', 'Piso ')}</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center font-bold">3</span>
                <div>
                  <p className="font-medium text-gray-900">Busca la celda</p>
                  <p className="text-sm text-gray-600">Celda número <strong>{currentParking.cellId}</strong></p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex-shrink-0 w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-bold">✓</span>
                <div>
                  <p className="font-medium text-gray-900">¡Encontraste tu vehículo!</p>
                  <p className="text-sm text-gray-600">Recuerda liberar el espacio al salir</p>
                </div>
              </li>
            </ol>
          </div>

          {/* Botones de Acción */}
          <div className="space-y-3">
            <button
              onClick={handleNavigate}
              className="w-full py-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all font-bold text-lg shadow-xl hover:shadow-2xl flex items-center justify-center gap-3"
            >
              <Navigation className="w-6 h-6" />
              Ver Mapa Detallado
            </button>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-4 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-xl hover:from-red-600 hover:to-orange-600 transition-all font-bold text-lg shadow-xl hover:shadow-2xl flex items-center justify-center gap-3"
            >
              <CheckCircle className="w-6 h-6" />
              Ya voy a Salir
            </button>

            <button
              onClick={() => navigate('/dashboard')}
              className="w-full py-3 bg-white text-gray-700 rounded-xl hover:bg-gray-100 transition-colors font-medium"
            >
              Volver al Dashboard
            </button>
          </div>

          {/* Consejo */}
          <div className="mt-6 bg-blue-900 bg-opacity-50 backdrop-blur-sm rounded-xl p-4 border-2 border-blue-400 text-white">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-6 h-6 flex-shrink-0 text-blue-300" />
              <div>
                <p className="font-bold mb-1">💡 Consejo</p>
                <p className="text-sm text-blue-100">
                  Toma una foto de la señalización cerca de tu celda para encontrarla más fácilmente
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FindMyCar;