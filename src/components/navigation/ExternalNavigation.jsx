import React, { useState, useEffect } from 'react';
import {
  Navigation,
  MapPin,
  Map as MapIcon,
  ExternalLink,
  Loader,
  AlertCircle,
  CheckCircle,
  Clock,
  Smartphone
} from 'lucide-react';
import { 
  PARKING_LOCATION, 
  calculateDistance, 
  formatDistance,
  estimateTravelTime,
  GEOFENCE_RADIUS 
} from '../../config/location';
import { useGeolocation } from '../../hooks/useGeolocation';
import toast from 'react-hot-toast';

const ExternalNavigation = ({ onArrived }) => {
  const { location, error, loading } = useGeolocation();
  const [distance, setDistance] = useState(null);
  const [isNearby, setIsNearby] = useState(false);
  const [travelTime, setTravelTime] = useState(null);

  useEffect(() => {
    if (location) {
      const dist = calculateDistance(
        location.lat,
        location.lng,
        PARKING_LOCATION.lat,
        PARKING_LOCATION.lng
      );
      
      setDistance(dist);
      setTravelTime(estimateTravelTime(dist));
      
      // Verificar si está dentro del geofence
      if (dist <= GEOFENCE_RADIUS) {
        setIsNearby(true);
        if (onArrived) {
          toast.success('¡Has llegado al parqueadero! 🎉', {
            icon: '📍',
            duration: 4000,
            style: {
              borderRadius: '16px',
              background: '#059669',
              color: '#fff',
              fontSize: '16px',
              fontWeight: 'bold'
            }
          });
          onArrived();
        }
      } else {
        setIsNearby(false);
      }
    }
  }, [location]);

  const openInGoogleMaps = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${PARKING_LOCATION.lat},${PARKING_LOCATION.lng}&travelmode=driving`;
    window.open(url, '_blank');
  };

  const openInWaze = () => {
    const url = `https://waze.com/ul?ll=${PARKING_LOCATION.lat},${PARKING_LOCATION.lng}&navigate=yes`;
    window.open(url, '_blank');
  };

  const openInAppleMaps = () => {
    const url = `https://maps.apple.com/?daddr=${PARKING_LOCATION.lat},${PARKING_LOCATION.lng}&dirflg=d`;
    window.open(url, '_blank');
  };

  if (loading) {
    return (
      <div className="bg-gradient-to-br from-gray-800/95 to-gray-900/95 backdrop-blur-xl rounded-3xl p-8 border-2 border-gray-700 shadow-2xl">
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <Loader className="w-12 h-12 text-purple-500 animate-spin mx-auto mb-4" />
            <p className="text-white font-semibold">Obteniendo tu ubicación...</p>
            <p className="text-gray-400 text-sm mt-2">Asegúrate de permitir el acceso a tu ubicación</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-gradient-to-br from-red-900/40 to-orange-900/40 backdrop-blur-xl rounded-3xl p-8 border-2 border-red-500/30 shadow-2xl">
        <div className="flex items-start gap-4">
          <AlertCircle className="w-8 h-8 text-red-400 flex-shrink-0" />
          <div>
            <h3 className="text-xl font-bold text-white mb-2">Error de Ubicación</h3>
            <p className="text-gray-300 mb-4">{error}</p>
            <p className="text-sm text-gray-400">
              Por favor, activa la ubicación en tu dispositivo y recarga la página.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Estado de Ubicación */}
      {isNearby ? (
        <div className="bg-gradient-to-r from-green-900/40 to-emerald-900/40 backdrop-blur-xl rounded-3xl p-6 border-2 border-green-500/30 shadow-2xl">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center animate-pulse">
              <CheckCircle className="w-10 h-10 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-black text-white mb-1">¡Has llegado!</h3>
              <p className="text-green-300">Estás dentro del parqueadero</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-purple-900/40 to-blue-900/40 backdrop-blur-xl rounded-3xl p-6 border-2 border-purple-500/30 shadow-2xl">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg">
              <MapPin className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-black text-white mb-2">{PARKING_LOCATION.name}</h3>
              <p className="text-gray-300 text-sm mb-3">{PARKING_LOCATION.address}</p>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-black/20 rounded-xl p-3 border border-white/10">
                  <div className="flex items-center gap-2 mb-1">
                    <Navigation className="w-4 h-4 text-purple-400" />
                    <span className="text-gray-400 text-xs">Distancia</span>
                  </div>
                  <p className="text-white font-bold text-xl">{formatDistance(distance)}</p>
                </div>
                
                <div className="bg-black/20 rounded-xl p-3 border border-white/10">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-4 h-4 text-blue-400" />
                    <span className="text-gray-400 text-xs">Tiempo est.</span>
                  </div>
                  <p className="text-white font-bold text-xl">{travelTime} min</p>
                </div>
              </div>
            </div>
          </div>

          {/* Botones de Navegación */}
          <div className="space-y-3">
            <button
              onClick={openInGoogleMaps}
              className="w-full p-4 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 text-white rounded-xl font-bold transition-all shadow-lg flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <MapIcon className="w-6 h-6" />
                </div>
                <span>Abrir en Google Maps</span>
              </div>
              <ExternalLink className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={openInWaze}
              className="w-full p-4 bg-gradient-to-r from-cyan-600 to-cyan-500 hover:from-cyan-700 hover:to-cyan-600 text-white rounded-xl font-bold transition-all shadow-lg flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <Navigation className="w-6 h-6" />
                </div>
                <span>Abrir en Waze</span>
              </div>
              <ExternalLink className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={openInAppleMaps}
              className="w-full p-4 bg-gradient-to-r from-gray-700 to-gray-600 hover:from-gray-600 hover:to-gray-500 text-white rounded-xl font-bold transition-all shadow-lg flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <Smartphone className="w-6 h-6" />
                </div>
                <span>Abrir en Apple Maps</span>
              </div>
              <ExternalLink className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      )}

      {/* Info adicional */}
      <div className="bg-blue-900/20 border border-blue-500/30 rounded-2xl p-5 backdrop-blur">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-6 h-6 text-blue-400 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-white font-bold mb-2">Instrucciones de llegada</h4>
            <ul className="text-gray-300 text-sm space-y-1.5">
              <li>• Sigue las indicaciones de tu app de navegación preferida</li>
              <li>• La entrada principal está en la Calle 67</li>
              <li>• Busca el letrero "ENTRADA/SALIDA"</li>
              <li>• Una vez dentro, activa la navegación interior</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Mapa estático preview - SIN API KEY, usando OpenStreetMap */}
      <div className="bg-gray-800 rounded-2xl overflow-hidden border-2 border-gray-700 shadow-xl">
        <div className="relative h-64">
          <iframe
            title="Mapa del parqueadero"
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${PARKING_LOCATION.lng - 0.005},${PARKING_LOCATION.lat - 0.005},${PARKING_LOCATION.lng + 0.005},${PARKING_LOCATION.lat + 0.005}&layer=mapnik&marker=${PARKING_LOCATION.lat},${PARKING_LOCATION.lng}`}
            className="w-full h-full"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
          />
          <div className="absolute top-4 left-4 bg-black/80 backdrop-blur px-4 py-2 rounded-lg">
            <p className="text-white text-sm font-semibold">📍 {PARKING_LOCATION.name}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExternalNavigation;