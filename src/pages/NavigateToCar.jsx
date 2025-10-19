import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Navigation } from 'lucide-react';
import { ref, onValue } from 'firebase/database';
import { rtdb } from '../services/firebase';
import toast from 'react-hot-toast';

const NavigateToCar = () => {
  const navigate = useNavigate();
  const { blockId, floorId, cellId } = useParams();
  const [cellData, setCellData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!blockId || !floorId || !cellId) {
      toast.error('Información incompleta');
      navigate('/find-my-car');
      return;
    }

    const cellRef = ref(rtdb, `parking/blocks/${blockId}/floors/${floorId}/cells/${cellId}`);
    
    const unsubscribe = onValue(cellRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setCellData(data);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [blockId, floorId, cellId, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white">Cargando mapa...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 p-4">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/find-my-car')}
          className="mb-4 flex items-center gap-2 text-white hover:text-purple-200 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">Volver</span>
        </button>

        <div className="bg-white rounded-2xl shadow-2xl p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            <Navigation className="w-6 h-6 text-purple-600" />
            Mapa de Navegación - Celda {cellId}
          </h2>

          {/* Aquí iría el mapa del piso con la celda resaltada */}
          <div className="bg-gray-100 rounded-xl p-8 mb-6 min-h-[400px] flex items-center justify-center">
            <div className="text-center">
              <MapPin className="w-24 h-24 text-purple-600 mx-auto mb-4" />
              <p className="text-xl font-bold text-gray-900 mb-2">Tu vehículo está en:</p>
              <p className="text-3xl font-bold text-purple-600">{cellId}</p>
              <p className="text-gray-600 mt-2">{blockId?.replace('_', ' ').toUpperCase()} - {floorId?.replace('floor_', 'Piso ')}</p>
            </div>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="w-full py-3 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-lg hover:from-green-700 hover:to-green-600 transition-all font-bold"
          >
            Confirmar que encontré mi vehículo
          </button>
        </div>
      </div>
    </div>
  );
};

export default NavigateToCar;