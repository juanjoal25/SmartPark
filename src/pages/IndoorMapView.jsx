import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import IndoorMap from '../components/map/IndoorMap';
import { Toaster } from 'react-hot-toast';

const IndoorMapView = () => {
  const { blockId } = useParams();
  const navigate = useNavigate();
  const [selectedCell, setSelectedCell] = useState(null);

  const handleCellSelect = (cellId, cellData) => {
    setSelectedCell({ id: cellId, ...cellData });
  };

  return (
    <div className="relative h-screen">
      {/* Botón de regreso */}
      <button
        onClick={() => navigate('/map')}
        className="absolute top-4 left-4 z-30 bg-white rounded-lg shadow-lg px-4 py-2 flex items-center gap-2 hover:bg-gray-50 transition-colors"
      >
        <ArrowLeft className="w-5 h-5" />
        <span className="font-medium">Volver al mapa</span>
      </button>

      <IndoorMap 
        blockId={blockId || 'block_18'} 
        onCellSelect={handleCellSelect}
      />

      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#363636',
            color: '#fff',
          },
        }}
      />
    </div>
  );
};

export default IndoorMapView;