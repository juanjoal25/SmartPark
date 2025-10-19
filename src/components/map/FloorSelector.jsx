import React, { useState, useEffect } from 'react';
import { ref, onValue } from 'firebase/database';
import { rtdb } from '../../services/firebase';

const FloorSelector = ({ selectedFloor, onFloorChange, blockId }) => {
  const [floors, setFloors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!blockId) {
      setLoading(false);
      return;
    }

    const floorsRef = ref(rtdb, `parking/blocks/${blockId}/floors`);
    
    const unsubscribe = onValue(floorsRef, (snapshot) => {
      const data = snapshot.val();
      
      if (data) {
        const floorsArray = Object.entries(data).map(([id, floorData]) => ({
          id,
          name: id.replace('floor_', 'Piso '),
          totalSpaces: floorData.totalSpaces || 0,
          availableSpaces: floorData.availableSpaces || 0
        }));
        
        setFloors(floorsArray);
      } else {
        // Si no hay datos, usar pisos por defecto
        setFloors([
          { id: 'floor_1', name: 'Piso 1', totalSpaces: 0, availableSpaces: 0 },
          { id: 'floor_2', name: 'Piso 2', totalSpaces: 0, availableSpaces: 0 },
          { id: 'floor_3', name: 'Piso 3', totalSpaces: 0, availableSpaces: 0 }
        ]);
      }
      
      setLoading(false);
    });

    return () => unsubscribe();
  }, [blockId]);

  if (loading) {
    return (
      <div className="flex justify-center py-4">
        <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (floors.length === 0) {
    return (
      <div className="text-center py-4 text-gray-500">
        <p>No hay pisos disponibles</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-4 mb-6">
      <h3 className="text-sm font-medium text-gray-700 mb-3">Seleccionar Piso</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {floors.map((floor) => {
          const isSelected = selectedFloor === floor.id;
          const occupancyPercent = floor.totalSpaces > 0 
            ? Math.round((1 - floor.availableSpaces / floor.totalSpaces) * 100)
            : 0;

          return (
            <button
              key={floor.id}
              onClick={() => onFloorChange(floor.id)}
              className={`
                relative p-4 rounded-lg border-2 transition-all
                ${isSelected 
                  ? 'border-purple-600 bg-purple-50 shadow-md' 
                  : 'border-gray-200 bg-white hover:border-purple-300'
                }
              `}
            >
              <div className="text-center">
                <div className={`text-2xl font-bold mb-1 ${
                  isSelected ? 'text-purple-600' : 'text-gray-900'
                }`}>
                  {floor.name}
                </div>
                
                <div className="text-xs text-gray-600 mb-2">
                  {floor.availableSpaces} / {floor.totalSpaces} libres
                </div>

                {/* Barra de ocupación */}
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      occupancyPercent > 80 ? 'bg-red-500' :
                      occupancyPercent > 50 ? 'bg-yellow-500' :
                      'bg-green-500'
                    }`}
                    style={{ width: `${100 - (floor.availableSpaces / floor.totalSpaces * 100)}%` }}
                  ></div>
                </div>
              </div>

              {isSelected && (
                <div className="absolute -top-2 -right-2 w-6 h-6 bg-purple-600 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default FloorSelector;