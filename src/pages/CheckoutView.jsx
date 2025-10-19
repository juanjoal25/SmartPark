import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, LogOut, MapPin, Clock, Car, CheckCircle } from 'lucide-react';
import { ref, onValue, set, query, orderByChild, equalTo, get } from 'firebase/database';
import { rtdb } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CheckoutView = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentParking, setCurrentParking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    loadCurrentParking();
  }, [user]);

  const loadCurrentParking = async () => {
    try {
      setLoading(true);
      
      // Buscar en todos los bloques y pisos
      const blocks = ['block_18', 'block_19', 'block_20'];
      const floors = ['floor_1', 'floor_2', 'floor_3'];
      
      let foundParking = null;

      for (const blockId of blocks) {
        for (const floorId of floors) {
          const cellsRef = ref(rtdb, `parking/blocks/${blockId}/floors/${floorId}/cells`);
          const snapshot = await get(cellsRef);
          
          if (snapshot.exists()) {
            const cells = snapshot.val();
            
            // Buscar celda ocupada por el usuario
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

      setCurrentParking(foundParking);
      
      if (!foundParking) {
        toast.error('No tienes ningún espacio ocupado actualmente');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al cargar información de parqueo');
    } finally {
      setLoading(false);
    }
  };

  const calculateParkingDuration = () => {
    if (!currentParking?.occupiedAt) return 'Desconocido';
    
    const startTime = new Date(currentParking.occupiedAt);
    const now = new Date();
    const diff = Math.floor((now - startTime) / 1000); // segundos
    
    const hours = Math.floor(diff / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes} minutos`;
  };

  const handleCheckout = async () => {
    if (!currentParking) return;

    setProcessing(true);

    try {
      const cellRef = ref(
        rtdb, 
        `parking/blocks/${currentParking.blockId}/floors/${currentParking.floorId}/cells/${currentParking.cellId}`
      );

      // Liberar la celda
      await set(cellRef, {
        id: currentParking.cellId,
        tipo: currentParking.tipo,
        estado: 'libre',
        userId: null,
        occupiedAt: null,
        assignedAt: null,
        expiresAt: null
      });

      // Registrar salida en historial (opcional)
      const exitLogRef = ref(rtdb, `gate_logs/${Date.now()}`);
      await set(exitLogRef, {
        userId: user.uid,
        cellId: currentParking.cellId,
        blockId: currentParking.blockId,
        floorId: currentParking.floorId,
        action: 'exit',
        timestamp: new Date().toISOString(),
        duration: calculateParkingDuration()
      });

      setConfirmed(true);
      toast.success('¡Espacio liberado! Que tengas un buen día 🚗');

      setTimeout(() => {
        navigate('/dashboard');
      }, 3000);

    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al liberar espacio');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white font-medium">Cargando información...</p>
        </div>
      </div>
    );
  }

  if (!currentParking) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Car className="w-10 h-10 text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            No hay espacio ocupado
          </h2>
          <p className="text-gray-600 mb-6">
            Actualmente no tienes ningún espacio de parqueo ocupado
          </p>
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
          >
            Volver al Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (confirmed) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-green-500 to-green-600">
        <div className="text-center bg-white rounded-2xl p-12 shadow-2xl max-w-md">
          <CheckCircle className="w-24 h-24 text-green-600 mx-auto mb-6" />
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            ¡Hasta pronto!
          </h2>
          <p className="text-xl text-gray-600 mb-2">
            Tu espacio ha sido liberado
          </p>
          <p className="text-lg font-bold text-purple-600">
            Tiempo estacionado: {calculateParkingDuration()}
          </p>
          <div className="mt-8 text-gray-500 text-sm">
            Redirigiendo al dashboard...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-600 to-orange-600 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-lg w-full">
        
        {/* Botón volver */}
        <button
          onClick={() => navigate('/dashboard')}
          className="mb-6 flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Cancelar</span>
        </button>

        {/* Título */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <LogOut className="w-10 h-10 text-red-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Salir del Parqueadero
          </h2>
          <p className="text-gray-600">
            Confirma que deseas liberar tu espacio
          </p>
        </div>

        {/* Información del parqueo actual */}
        <div className="bg-gradient-to-r from-red-50 to-orange-50 rounded-xl p-6 mb-6">
          <h3 className="font-bold text-gray-900 mb-4 text-lg">
            Tu espacio actual
          </h3>

          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-gray-200">
              <div className="flex items-center gap-2 text-gray-600">
                <MapPin className="w-5 h-5" />
                <span className="font-medium">Celda:</span>
              </div>
              <span className="font-bold text-gray-900 text-xl">
                {currentParking.cellId}
              </span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600 font-medium">Ubicación:</span>
              <span className="font-bold text-gray-900">
                {currentParking.blockId?.replace('_', ' ').toUpperCase()}
              </span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600 font-medium">Piso:</span>
              <span className="font-bold text-gray-900">
                {currentParking.floorId?.replace('floor_', 'Piso ')}
              </span>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-gray-200">
              <span className="text-gray-600 font-medium">Tipo:</span>
              <span className="font-bold text-gray-900 capitalize">
                {currentParking.tipo === 'electrico' ? '⚡ Eléctrico' :
                 currentParking.tipo === 'pmr' ? '♿ PMR' :
                 '🚗 Regular'}
              </span>
            </div>

            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-2 text-gray-600">
                <Clock className="w-5 h-5" />
                <span className="font-medium">Tiempo estacionado:</span>
              </div>
              <span className="font-bold text-purple-600 text-lg">
                {calculateParkingDuration()}
              </span>
            </div>
          </div>
        </div>

        {/* Información importante */}
        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4 mb-6">
          <h4 className="font-bold text-yellow-900 mb-2 flex items-center gap-2">
            ⚠️ Importante
          </h4>
          <ul className="space-y-2 text-sm text-yellow-800">
            <li>• Asegúrate de tener todas tus pertenencias</li>
            <li>• Revisa que no hayas dejado nada en el vehículo</li>
            <li>• Tu espacio quedará disponible inmediatamente</li>
            <li>• Podrás volver a reservar cuando lo necesites</li>
          </ul>
        </div>

        {/* Botones de acción */}
        <div className="space-y-3">
          <button
            onClick={handleCheckout}
            disabled={processing}
            className="w-full flex items-center justify-center gap-3 py-4 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-xl hover:from-red-700 hover:to-red-600 transition-all font-bold text-lg shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {processing ? (
              <>
                <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Liberando espacio...</span>
              </>
            ) : (
              <>
                <LogOut className="w-6 h-6" />
                Confirmar Salida
              </>
            )}
          </button>

          <button
            onClick={() => navigate('/dashboard')}
            disabled={processing}
            className="w-full py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors font-medium disabled:opacity-50"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};

export default CheckoutView;