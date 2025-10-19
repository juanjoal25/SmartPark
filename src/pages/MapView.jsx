import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building, RefreshCw, ArrowLeft, Zap, Navigation } from 'lucide-react';
import { useParkingData } from '../hooks/useParkingData';
import toast from 'react-hot-toast';
import { ref, set } from 'firebase/database';
import { rtdb } from '../services/firebase';
import { useAuth } from '../context/AuthContext';

const MapView = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { parkingData, loading } = useParkingData();
  const [buildings, setBuildings] = useState([]);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [autoAssigning, setAutoAssigning] = useState(false);

  useEffect(() => {
    if (parkingData?.blocks) {
      const buildingData = Object.entries(parkingData.blocks).map(([id, block]) => {
        const floors = Object.values(block.floors || {});
        const total = floors.reduce((sum, floor) => sum + (floor.totalSpaces || 0), 0);
        const available = floors.reduce((sum, floor) => sum + (floor.availableSpaces || 0), 0);

        return {
          id,
          name: id.replace('_', ' ').toUpperCase(),
          total,
          available,
          occupied: total - available,
          isLocked: block.locked || false
        };
      });
      
      setBuildings(buildingData);
    }
  }, [parkingData]);

  const getAvailabilityColor = (available, total) => {
    const percentage = (available / total) * 100;
    if (percentage > 50) return 'bg-green-500';
    if (percentage > 20) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getAvailabilityBorder = (available, total) => {
    const percentage = (available / total) * 100;
    if (percentage > 50) return 'border-green-500';
    if (percentage > 20) return 'border-yellow-500';
    return 'border-red-500';
  };

  // NUEVA FUNCIÓN: Asignación automática del mejor espacio
  const handleQuickPark = async () => {
    setAutoAssigning(true);

    try {
      // Buscar el primer espacio disponible en todos los bloques
      let bestSpace = null;

      for (const [blockId, block] of Object.entries(parkingData?.blocks || {})) {
        if (block.locked) continue; // Saltar bloques bloqueados

        for (const [floorId, floor] of Object.entries(block.floors || {})) {
          for (const [cellId, cell] of Object.entries(floor.cells || {})) {
            if (cell.estado === 'libre') {
              bestSpace = { blockId, floorId, cellId, cell };
              break;
            }
          }
          if (bestSpace) break;
        }
        if (bestSpace) break;
      }

      if (!bestSpace) {
        toast.error('No hay espacios disponibles en este momento');
        setAutoAssigning(false);
        return;
      }

      // Asignar el espacio automáticamente
      const cellRef = ref(rtdb, `parking/blocks/${bestSpace.blockId}/floors/${bestSpace.floorId}/cells/${bestSpace.cellId}`);
      const expirationTime = Date.now() + (15 * 60 * 1000);
      
      await set(cellRef, {
        ...bestSpace.cell,
        estado: 'reservado',
        userId: user.uid,
        assignedAt: new Date().toISOString(),
        expiresAt: new Date(expirationTime).toISOString()
      });

      toast.success(`¡Espacio asignado! ${bestSpace.cellId} 🎉`);
      
      // Navegar directamente a la navegación
      navigate(`/navigate/${bestSpace.blockId}/${bestSpace.floorId}/${bestSpace.cellId}`);
      
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al asignar espacio');
    } finally {
      setAutoAssigning(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-purple-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Cargando mapa...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Volver</span>
            </button>

            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2 justify-center">
                <Building className="w-6 h-6 text-purple-600" />
                Mapa de Parqueaderos
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Última actualización: {new Date().toLocaleTimeString('es-CO')}
              </p>
            </div>
            
            <button
              onClick={() => navigate('/profile')}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
            >
              Mi Perfil
            </button>
          </div>
        </div>
      </div>

      {/* Botón de Parqueo Rápido */}
      <div className="container mx-auto px-4 py-6">
        <button
          onClick={handleQuickPark}
          disabled={autoAssigning}
          className="w-full py-4 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-xl hover:from-green-700 hover:to-green-600 transition-all shadow-lg hover:shadow-xl font-bold text-lg flex items-center justify-center gap-3 disabled:opacity-50"
        >
          {autoAssigning ? (
            <>
              <RefreshCw className="w-6 h-6 animate-spin" />
              Buscando mejor espacio...
            </>
          ) : (
            <>
              <Zap className="w-6 h-6" />
              ⚡ Parqueo Rápido - Asignar Automáticamente
            </>
          )}
        </button>
        <p className="text-center text-sm text-gray-600 mt-2">
          Te asignaremos el espacio disponible más cercano
        </p>
      </div>

      {/* Buildings Grid */}
      <div className="container mx-auto px-4 pb-8">
        {buildings.length === 0 ? (
          <div className="text-center py-12">
            <Building className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No hay parqueaderos disponibles</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {buildings.map((building) => (
              <div
                key={building.id}
                onClick={() => !building.isLocked && navigate(`/indoor/${building.id}`)}
                className={`bg-white rounded-xl shadow-lg p-6 transition-all hover:shadow-2xl border-4 ${
                  building.isLocked 
                    ? 'border-gray-300 opacity-60 cursor-not-allowed'
                    : `${getAvailabilityBorder(building.available, building.total)} cursor-pointer hover:scale-105`
                }`}
              >
                {/* Indicador de bloqueado */}
                {building.isLocked && (
                  <div className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                    🔒 BLOQUEADO
                  </div>
                )}

                {/* Header del edificio */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      building.isLocked ? 'bg-gray-400' : getAvailabilityColor(building.available, building.total)
                    }`}>
                      <Building className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900">{building.name}</h3>
                      <p className="text-sm text-gray-600">Universidad UPB</p>
                    </div>
                  </div>
                </div>

                {/* Estadísticas */}
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Disponibles:</span>
                    <span className="text-2xl font-bold text-green-600">{building.available}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Ocupados:</span>
                    <span className="text-2xl font-bold text-red-600">{building.occupied}</span>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Total:</span>
                    <span className="text-2xl font-bold text-gray-900">{building.total}</span>
                  </div>
                </div>

                {/* Barra de progreso */}
                <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                  <div
                    className={`h-3 rounded-full transition-all ${
                      building.isLocked ? 'bg-gray-400' : getAvailabilityColor(building.available, building.total)
                    }`}
                    style={{ width: `${building.isLocked ? 0 : (building.available / building.total) * 100}%` }}
                  ></div>
                </div>

                {/* Botón */}
                {!building.isLocked && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/indoor/${building.id}`);
                    }}
                    className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition-colors font-medium flex items-center justify-center gap-2"
                  >
                    <Navigation className="w-5 h-5" />
                    Ver Mapa Interior
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Leyenda */}
        <div className="mt-8 bg-white rounded-xl shadow-md p-6">
          <h3 className="font-bold text-gray-800 mb-4 text-lg">Estado de Disponibilidad</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-green-500"></div>
              <div>
                <p className="font-medium text-gray-900">Disponible</p>
                <p className="text-sm text-gray-600">&gt; 50% libre</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-yellow-500"></div>
              <div>
                <p className="font-medium text-gray-900">Ocupado Parcial</p>
                <p className="text-sm text-gray-600">20-50% libre</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-red-500"></div>
              <div>
                <p className="font-medium text-gray-900">Casi Lleno</p>
                <p className="text-sm text-gray-600">&lt; 20% libre</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gray-400"></div>
              <div>
                <p className="font-medium text-gray-900">🔒 Bloqueado</p>
                <p className="text-sm text-gray-600">Requiere acceso</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapView;