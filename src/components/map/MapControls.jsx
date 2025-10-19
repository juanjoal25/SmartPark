import React from 'react';
import { ZoomIn, ZoomOut, Home } from 'lucide-react';

const MapControls = ({ onZoomIn, onZoomOut, onReset }) => {
  return (
    <div className="absolute bottom-20 right-4 z-10 flex flex-col gap-2">
      <button
        onClick={onZoomIn}
        className="p-3 bg-white rounded-lg shadow-lg hover:bg-gray-50 transition-colors"
        title="Acercar"
      >
        <ZoomIn className="w-6 h-6 text-gray-700" />
      </button>
      
      <button
        onClick={onZoomOut}
        className="p-3 bg-white rounded-lg shadow-lg hover:bg-gray-50 transition-colors"
        title="Alejar"
      >
        <ZoomOut className="w-6 h-6 text-gray-700" />
      </button>
      
      <button
        onClick={onReset}
        className="p-3 bg-white rounded-lg shadow-lg hover:bg-gray-50 transition-colors"
        title="Centrar"
      >
        <Home className="w-6 h-6 text-gray-700" />
      </button>
    </div>
  );
};

export default MapControls;