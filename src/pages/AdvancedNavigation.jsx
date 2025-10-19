import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, 
  Compass,
  Map as MapIcon
} from 'lucide-react';
import ExternalNavigation from '../components/navigation/ExternalNavigation';
import Map3DViewer from '../components/navigation/Map3DViewer';

const AdvancedNavigation = () => {
  const navigate = useNavigate();
  const { blockId, floorId, cellId } = useParams();
  const [activeTab, setActiveTab] = useState('gps');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-800/95 to-gray-900/95 backdrop-blur-xl shadow-2xl border-b-2 border-purple-500/30 sticky top-0 z-20">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => navigate(`/navigate/${blockId}/${floorId}/${cellId}`)}
              className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">Volver a Navegación</span>
            </button>

            <div className="text-center">
              <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400">
                Navegación Avanzada
              </h1>
              <p className="text-sm text-gray-400">
                {blockId?.replace('_', ' ').toUpperCase()} · {floorId?.replace('floor_', 'Piso ')} · Espacio {cellId}
              </p>
            </div>

            <div className="w-40"></div>
          </div>

          {/* Tabs mejorados */}
          <div className="flex gap-3">
            <button
              onClick={() => setActiveTab('gps')}
              className={`flex-1 py-4 px-6 rounded-xl font-bold transition-all flex items-center justify-center gap-3 shadow-lg ${
                activeTab === 'gps'
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white scale-105 shadow-blue-500/50'
                  : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50 hover:scale-102'
              }`}
            >
              <Compass className="w-5 h-5" />
              <span>GPS al Parqueadero</span>
            </button>

            <button
              onClick={() => setActiveTab('3d')}
              className={`flex-1 py-4 px-6 rounded-xl font-bold transition-all flex items-center justify-center gap-3 shadow-lg ${
                activeTab === '3d'
                  ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white scale-105 shadow-purple-500/50'
                  : 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50 hover:scale-102'
              }`}
            >
              <MapIcon className="w-5 h-5" />
              <span>Mapa 3D Interactivo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-6 py-8 max-w-7xl">
        {activeTab === 'gps' && (
          <div className="animate-fadeIn">
            <ExternalNavigation 
              onArrived={() => {
                setActiveTab('3d');
              }}
            />
          </div>
        )}

        {activeTab === '3d' && (
          <div className="animate-fadeIn">
            <Map3DViewer 
              blockId={blockId} 
              floorId={floorId} 
              targetCell={cellId} 
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default AdvancedNavigation;