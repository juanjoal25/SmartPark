import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, 
  MapPin, 
  Navigation as NavigationIcon, 
  Clock, 
  CheckCircle2, 
  X,
  AlertCircle,
  Zap,
  Accessibility,
  Car,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  CornerDownRight,
  MoveRight,
  Compass
} from 'lucide-react';
import { ref, onValue, update } from 'firebase/database';
import { rtdb } from '../services/firebase';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const NavigationView = () => {
  const navigate = useNavigate();
  const { blockId, floorId, cellId } = useParams();
  const { user } = useAuth();
  
  const [cellData, setCellData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState(900); // 15 minutos en segundos
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (!blockId || !floorId || !cellId) {
      setLoading(false);
      return;
    }

    const cellRef = ref(rtdb, `parking/blocks/${blockId}/floors/${floorId}/cells/${cellId}`);
    
    const unsubscribe = onValue(cellRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setCellData({ id: cellId, ...data });
        
        if (data.expiresAt) {
          const expirationTime = new Date(data.expiresAt).getTime();
          const now = Date.now();
          const remaining = Math.max(0, Math.floor((expirationTime - now) / 1000));
          setTimeRemaining(remaining);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [blockId, floorId, cellId]);

  useEffect(() => {
    if (timeRemaining <= 0) return;

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          toast.error('¡Tiempo expirado! La reserva ha sido cancelada.');
          handleCancelReservation();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining]);

  const getDetailedInstructions = () => {
    if (!cellData) return { location: '', instructions: [] };

    const cellNumber = parseInt(cellId.replace(/[A-Z]/g, ''));
    
    let location = '';
    let instructions = [];

    if (cellNumber >= 1 && cellNumber <= 15) {
      location = 'Fila Superior';
      const position = cellNumber - 1;
      instructions = [
        {
          step: 1,
          icon: <Car className="w-6 h-6" />,
          title: 'Ingresa por la Entrada Principal',
          description: 'Encontrarás la señalización de "ENTRADA/SALIDA" en la esquina superior izquierda del parqueadero',
          color: 'text-green-500'
        },
        {
          step: 2,
          icon: <ArrowUp className="w-6 h-6" />,
          title: 'Dirígete a la Fila Superior',
          description: 'Esta fila está ubicada inmediatamente después de la entrada',
          color: 'text-blue-500'
        },
        {
          step: 3,
          icon: <ArrowRight className="w-6 h-6" />,
          title: `Busca el espacio ${cellId}`,
          description: `Tu espacio está en la posición ${position + 1} de la fila superior (${position < 7 ? 'lado izquierdo' : 'lado derecho'})`,
          color: 'text-purple-500'
        },
        {
          step: 4,
          icon: <CheckCircle2 className="w-6 h-6" />,
          title: 'Estaciona tu vehículo',
          description: 'Asegúrate de estacionar dentro de las líneas demarcadas',
          color: 'text-green-500'
        },
        {
          step: 5,
          icon: <AlertCircle className="w-6 h-6" />,
          title: 'Confirma tu llegada',
          description: 'Presiona el botón "¡Ya llegué!" para confirmar que has estacionado',
          color: 'text-yellow-500'
        }
      ];
    } else if (cellNumber >= 16 && cellNumber <= 20) {
      location = 'Columna Izquierda';
      const rowNumber = cellNumber - 15;
      instructions = [
        {
          step: 1,
          icon: <Car className="w-6 h-6" />,
          title: 'Ingresa por la Entrada Principal',
          description: 'Avanza por el pasillo principal',
          color: 'text-green-500'
        },
        {
          step: 2,
          icon: <ArrowDown className="w-6 h-6" />,
          title: 'Sigue las flechas hacia abajo (⬇)',
          description: 'En el pasillo lateral izquierdo, las flechas indican el sentido de circulación hacia abajo',
          color: 'text-blue-500'
        },
        {
          step: 3,
          icon: <CornerDownRight className="w-6 h-6" />,
          title: `Localiza tu espacio ${cellId}`,
          description: `Es el espacio ${rowNumber} de la columna izquierda (contando desde arriba)`,
          color: 'text-purple-500'
        },
        {
          step: 4,
          icon: <CheckCircle2 className="w-6 h-6" />,
          title: 'Estaciona correctamente',
          description: 'Posiciona tu vehículo paralelo a las líneas',
          color: 'text-green-500'
        },
        {
          step: 5,
          icon: <AlertCircle className="w-6 h-6" />,
          title: 'Confirma tu llegada',
          description: 'Marca como completada tu navegación',
          color: 'text-yellow-500'
        }
      ];
    } else if (cellNumber >= 21 && cellNumber <= 30) {
      location = 'Bloque Central Izquierdo';
      const blockPosition = Math.floor((cellNumber - 21) / 2) + 1;
      const side = (cellNumber - 21) % 2 === 0 ? 'izquierda' : 'derecha';
      instructions = [
        {
          step: 1,
          icon: <Car className="w-6 h-6" />,
          title: 'Ingresa por la Entrada Principal',
          description: 'Avanza hacia el área central del parqueadero',
          color: 'text-green-500'
        },
        {
          step: 2,
          icon: <ArrowRight className="w-6 h-6" />,
          title: 'Dirígete al Bloque Central Izquierdo',
          description: 'Es el primer bloque de espacios en el centro, después de la columna lateral',
          color: 'text-blue-500'
        },
        {
          step: 3,
          icon: <ArrowUp className="w-6 h-6" />,
          title: 'Sigue las flechas hacia arriba (⬆)',
          description: 'En este bloque, el flujo vehicular va hacia arriba',
          color: 'text-cyan-500'
        },
        {
          step: 4,
          icon: <MapPin className="w-6 h-6" />,
          title: `Busca el espacio ${cellId}`,
          description: `Fila ${blockPosition} del bloque, lado ${side}`,
          color: 'text-purple-500'
        },
        {
          step: 5,
          icon: <CheckCircle2 className="w-6 h-6" />,
          title: 'Estaciona tu vehículo',
          description: 'Posiciónate entre las líneas blancas demarcadas',
          color: 'text-green-500'
        },
        {
          step: 6,
          icon: <AlertCircle className="w-6 h-6" />,
          title: 'Confirma tu llegada',
          description: 'Presiona "¡Ya llegué!" cuando hayas estacionado',
          color: 'text-yellow-500'
        }
      ];
    } else if (cellNumber >= 31 && cellNumber <= 40) {
      location = 'Bloque Central Medio';
      const blockPosition = Math.floor((cellNumber - 31) / 2) + 1;
      const side = (cellNumber - 31) % 2 === 0 ? 'izquierda' : 'derecha';
      instructions = [
        {
          step: 1,
          icon: <Car className="w-6 h-6" />,
          title: 'Ingresa por la Entrada Principal',
          description: 'Continúa hacia el centro del parqueadero',
          color: 'text-green-500'
        },
        {
          step: 2,
          icon: <MoveRight className="w-6 h-6" />,
          title: 'Avanza al Bloque Central Medio',
          description: 'Es el bloque del centro, entre el bloque izquierdo y el derecho',
          color: 'text-blue-500'
        },
        {
          step: 3,
          icon: <ArrowUp className="w-6 h-6" />,
          title: 'Sigue las flechas hacia arriba (⬆)',
          description: 'El tráfico en este bloque circula hacia arriba',
          color: 'text-cyan-500'
        },
        {
          step: 4,
          icon: <MapPin className="w-6 h-6" />,
          title: `Localiza el espacio ${cellId}`,
          description: `Fila ${blockPosition}, lado ${side} del bloque central`,
          color: 'text-purple-500'
        },
        {
          step: 5,
          icon: <CheckCircle2 className="w-6 h-6" />,
          title: 'Estaciona correctamente',
          description: 'Centra tu vehículo entre las líneas',
          color: 'text-green-500'
        },
        {
          step: 6,
          icon: <AlertCircle className="w-6 h-6" />,
          title: 'Confirma tu llegada',
          description: 'Toca el botón verde para confirmar',
          color: 'text-yellow-500'
        }
      ];
    } else if (cellNumber >= 41 && cellNumber <= 50) {
      location = 'Bloque Central Derecho';
      const blockPosition = Math.floor((cellNumber - 41) / 2) + 1;
      const side = (cellNumber - 41) % 2 === 0 ? 'izquierda' : 'derecha';
      instructions = [
        {
          step: 1,
          icon: <Car className="w-6 h-6" />,
          title: 'Ingresa por la Entrada Principal',
          description: 'Avanza hacia el lado derecho del parqueadero',
          color: 'text-green-500'
        },
        {
          step: 2,
          icon: <ArrowRight className="w-6 h-6" />,
          title: 'Dirígete al Bloque Central Derecho',
          description: 'Es el tercer bloque central, más cercano a la columna derecha',
          color: 'text-blue-500'
        },
        {
          step: 3,
          icon: <ArrowUp className="w-6 h-6" />,
          title: 'Sigue las flechas hacia arriba (⬆)',
          description: 'Este bloque tiene circulación ascendente',
          color: 'text-cyan-500'
        },
        {
          step: 4,
          icon: <MapPin className="w-6 h-6" />,
          title: `Encuentra el espacio ${cellId}`,
          description: `Fila ${blockPosition}, lado ${side} del bloque derecho`,
          color: 'text-purple-500'
        },
        {
          step: 5,
          icon: <CheckCircle2 className="w-6 h-6" />,
          title: 'Estaciona tu vehículo',
          description: 'Alinea tu vehículo dentro del espacio demarcado',
          color: 'text-green-500'
        },
        {
          step: 6,
          icon: <AlertCircle className="w-6 h-6" />,
          title: 'Confirma tu llegada',
          description: 'Presiona "¡Ya llegué!" al completar',
          color: 'text-yellow-500'
        }
      ];
    } else if (cellNumber >= 51 && cellNumber <= 55) {
      location = 'Columna Derecha';
      const rowNumber = cellNumber - 50;
      instructions = [
        {
          step: 1,
          icon: <Car className="w-6 h-6" />,
          title: 'Ingresa por la Entrada Principal',
          description: 'Atraviesa todo el parqueadero hacia la derecha',
          color: 'text-green-500'
        },
        {
          step: 2,
          icon: <ArrowRight className="w-6 h-6" />,
          title: 'Avanza hasta la Columna Derecha',
          description: 'Es la última columna de espacios en el extremo derecho',
          color: 'text-blue-500'
        },
        {
          step: 3,
          icon: <MapPin className="w-6 h-6" />,
          title: `Localiza el espacio ${cellId}`,
          description: `Es el espacio número ${rowNumber} de la columna derecha`,
          color: 'text-purple-500'
        },
        {
          step: 4,
          icon: <CheckCircle2 className="w-6 h-6" />,
          title: 'Estaciona correctamente',
          description: 'Posiciona tu vehículo paralelo a la pared',
          color: 'text-green-500'
        },
        {
          step: 5,
          icon: <AlertCircle className="w-6 h-6" />,
          title: 'Confirma tu llegada',
          description: 'Marca como completada la navegación',
          color: 'text-yellow-500'
        }
      ];
    } else {
      location = 'Fila Inferior';
      const position = cellNumber - 56;
      instructions = [
        {
          step: 1,
          icon: <Car className="w-6 h-6" />,
          title: 'Ingresa por la Entrada Principal',
          description: 'Recorre todo el parqueadero hacia abajo',
          color: 'text-green-500'
        },
        {
          step: 2,
          icon: <ArrowDown className="w-6 h-6" />,
          title: 'Sigue las flechas hacia la Fila Inferior',
          description: 'Las flechas en el pasillo inferior apuntan hacia la derecha (→)',
          color: 'text-blue-500'
        },
        {
          step: 3,
          icon: <ArrowRight className="w-6 h-6" />,
          title: `Busca el espacio ${cellId}`,
          description: `Posición ${position + 1} de la fila inferior (${position < 7 ? 'lado izquierdo' : 'lado derecho'})`,
          color: 'text-purple-500'
        },
        {
          step: 4,
          icon: <CheckCircle2 className="w-6 h-6" />,
          title: 'Estaciona tu vehículo',
          description: 'Esta fila está cerca del punto de pago',
          color: 'text-green-500'
        },
        {
          step: 5,
          icon: <AlertCircle className="w-6 h-6" />,
          title: 'Confirma tu llegada',
          description: 'Presiona el botón verde para completar',
          color: 'text-yellow-500'
        }
      ];
    }

    return { location, instructions };
  };

  const handleArrived = async () => {
    try {
      const cellRef = ref(rtdb, `parking/blocks/${blockId}/floors/${floorId}/cells/${cellId}`);
      await update(cellRef, {
        estado: 'ocupado',
        arrivedAt: new Date().toISOString(),
        userId: user.uid
      });

      toast.success('¡Perfecto! Disfruta tu estadía 🎉', {
        duration: 3000,
        style: {
          borderRadius: '16px',
          background: '#059669',
          color: '#fff',
          fontSize: '16px',
          fontWeight: 'bold'
        }
      });

      setTimeout(() => navigate('/map'), 1500);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al confirmar llegada');
    }
  };

  const handleCancelReservation = async () => {
    try {
      const cellRef = ref(rtdb, `parking/blocks/${blockId}/floors/${floorId}/cells/${cellId}`);
      await update(cellRef, {
        estado: 'libre',
        userId: null,
        assignedAt: null,
        expiresAt: null
      });

      toast.success('Reserva cancelada exitosamente');
      navigate('/map');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al cancelar reserva');
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getTimeColor = () => {
    if (timeRemaining > 600) return 'text-green-500';
    if (timeRemaining > 300) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getProgressPercentage = () => {
    return ((900 - timeRemaining) / 900) * 100;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
            <div className="absolute inset-2 border-4 border-blue-600 border-b-transparent rounded-full animate-spin animation-delay-150"></div>
            <div className="absolute inset-4 border-4 border-pink-600 border-l-transparent rounded-full animate-spin animation-delay-300"></div>
          </div>
          <p className="text-white font-bold text-xl">Cargando navegación...</p>
        </div>
      </div>
    );
  }

  if (!cellData) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-white font-bold text-xl mb-4">Celda no encontrada</p>
          <button
            onClick={() => navigate('/map')}
            className="px-6 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors"
          >
            Volver al Mapa
          </button>
        </div>
      </div>
    );
  }

  const { location, instructions } = getDetailedInstructions();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 pb-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-gray-800/95 to-gray-900/95 backdrop-blur-xl shadow-2xl border-b-2 border-purple-500/30 sticky top-0 z-20">
        <div className="container mx-auto px-6 py-4">
          <button
            onClick={() => navigate('/map')}
            className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Volver al Mapa</span>
          </button>

          {/* Temporizador Grande */}
          <div className="text-center mb-4">
            <div className={`text-7xl font-black ${getTimeColor()} mb-2 drop-shadow-[0_0_20px_currentColor]`}>
              {formatTime(timeRemaining)}
            </div>
            <p className="text-gray-400 text-lg font-medium">Tiempo restante para llegar</p>
            
            {/* Barra de progreso */}
            <div className="mt-4 w-full max-w-2xl mx-auto bg-gray-700 rounded-full h-3 overflow-hidden">
              <div 
                className={`h-full transition-all duration-1000 ${
                  timeRemaining > 600 ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                  timeRemaining > 300 ? 'bg-gradient-to-r from-yellow-500 to-orange-500' :
                  'bg-gradient-to-r from-red-500 to-pink-500'
                }`}
                style={{ width: `${getProgressPercentage()}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-6 max-w-2xl">
        {/* Tarjeta de Información del Espacio */}
        <div className="bg-gradient-to-br from-purple-900/40 to-blue-900/40 backdrop-blur-xl rounded-3xl p-6 border-2 border-purple-500/30 shadow-2xl mb-6">
          <div className="flex items-center gap-5 mb-4">
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-500 rounded-2xl flex items-center justify-center shadow-2xl">
              <MapPin className="w-10 h-10 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-4xl font-black text-white mb-2">{cellData.id}</h2>
              <p className="text-purple-300 font-semibold text-lg">{location}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-800/50 backdrop-blur rounded-xl p-4 border border-gray-700">
              <p className="text-gray-400 text-sm mb-1">Piso</p>
              <p className="text-white font-bold text-xl">{floorId.replace('floor_', 'Piso ')}</p>
            </div>
            <div className="bg-gray-800/50 backdrop-blur rounded-xl p-4 border border-gray-700">
              <p className="text-gray-400 text-sm mb-1">Tipo</p>
              <div className="flex items-center gap-2">
                {cellData.tipo === 'electrico' && (
                  <>
                    <Zap className="w-5 h-5 text-green-400" />
                    <p className="text-white font-bold text-xl">Eléctrico</p>
                  </>
                )}
                {cellData.tipo === 'pmr' && (
                  <>
                    <Accessibility className="w-5 h-5 text-blue-400" />
                    <p className="text-white font-bold text-xl">PMR</p>
                  </>
                )}
                {cellData.tipo === 'regular' && (
                  <>
                    <Car className="w-5 h-5 text-purple-400" />
                    <p className="text-white font-bold text-xl">Regular</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Instrucciones Paso a Paso */}
        <div className="bg-gradient-to-br from-gray-800/95 to-gray-900/95 backdrop-blur-xl rounded-3xl p-6 border-2 border-gray-700 shadow-2xl mb-6">
          <h3 className="text-2xl font-black text-white mb-6 flex items-center gap-3">
            <NavigationIcon className="w-7 h-7 text-blue-400" />
            Cómo llegar
          </h3>

          <div className="space-y-4">
            {instructions.map((instruction, index) => {
              const isActive = currentStep === index;
              const isCompleted = currentStep > index;

              return (
                <div
                  key={`instruction-${index}`}
                  className={`relative p-5 rounded-2xl transition-all duration-300 cursor-pointer ${
                    isActive 
                      ? 'bg-gradient-to-r from-purple-900/60 to-blue-900/60 ring-2 ring-purple-500 scale-105 shadow-xl' 
                      : isCompleted
                        ? 'bg-green-900/30 border border-green-500/30'
                        : 'bg-gray-800/50 border border-gray-700 hover:bg-gray-700/50'
                  }`}
                  onClick={() => setCurrentStep(index)}
                >
                  <div className="flex items-start gap-4">
                    <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center ${
                      isCompleted ? 'bg-green-500' : isActive ? 'bg-purple-600' : 'bg-gray-700'
                    } shadow-lg`}>
                      {isCompleted ? (
                        <CheckCircle2 className="w-6 h-6 text-white" />
                      ) : (
                        <div className={instruction.color}>
                          {instruction.icon}
                        </div>
                      )}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                          isCompleted ? 'bg-green-500/20 text-green-400' :
                          isActive ? 'bg-purple-500/20 text-purple-400' :
                          'bg-gray-600/30 text-gray-400'
                        }`}>
                          PASO {instruction.step}
                        </span>
                        {isActive && (
                          <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded-full font-bold animate-pulse">
                            ACTUAL
                          </span>
                        )}
                      </div>
                      <h4 className="text-white font-bold text-lg mb-2">{instruction.title}</h4>
                      <p className="text-gray-300 text-sm leading-relaxed">{instruction.description}</p>
                    </div>

                    {!isCompleted && !isActive && (
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-gray-500 font-bold text-sm">
                          {instruction.step}
                        </div>
                      </div>
                    )}
                  </div>

                  {index < instructions.length - 1 && (
                    <div className={`absolute left-11 bottom-0 w-0.5 h-4 transform translate-y-full ${
                      isCompleted ? 'bg-green-500' : 'bg-gray-700'
                    }`}></div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
              className="flex-1 px-4 py-3 bg-gray-700 text-white rounded-xl hover:bg-gray-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed font-semibold"
            >
              ← Anterior
            </button>
            <button
              onClick={() => setCurrentStep(Math.min(instructions.length - 1, currentStep + 1))}
              disabled={currentStep === instructions.length - 1}
              className="flex-1 px-4 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-all disabled:opacity-30 disabled:cursor-not-allowed font-semibold"
            >
              Siguiente →
            </button>
          </div>
        </div>

        {/* Botones de Acción */}
        <div className="space-y-3">
          {/* Botón de Navegación Avanzada 3D */}
          <button
            onClick={() => navigate(`/advanced-navigation/${blockId}/${floorId}/${cellData.id}`)}
            className="w-full py-5 bg-gradient-to-r from-purple-600 via-blue-600 to-cyan-600 text-white rounded-2xl font-black text-xl hover:from-purple-700 hover:via-blue-700 hover:to-cyan-700 transition-all shadow-2xl flex items-center justify-center gap-3 group"
          >
            <Compass className="w-7 h-7 group-hover:rotate-180 transition-transform duration-500" />
            Navegación Avanzada 3D
            <span className="px-3 py-1 bg-white/20 rounded-full text-sm font-semibold animate-pulse">
              NUEVO
            </span>
          </button>

          <button
            onClick={handleArrived}
            className="w-full py-5 bg-gradient-to-r from-green-600 via-emerald-600 to-green-600 text-white rounded-2xl font-black text-xl shadow-2xl hover:scale-105 transition-transform flex items-center justify-center gap-3"
          >
            <CheckCircle2 className="w-7 h-7" />
            ¡Ya llegué!
          </button>

          <button
            onClick={handleCancelReservation}
            className="w-full py-4 bg-gradient-to-r from-red-600/20 to-pink-600/20 text-red-400 rounded-2xl font-bold text-lg border-2 border-red-500/30 hover:bg-red-600/30 transition-all flex items-center justify-center gap-3"
          >
            <X className="w-6 h-6" />
            Cancelar asignación
          </button>
        </div>

        {/* Consejos adicionales */}
        <div className="mt-6 bg-blue-900/20 backdrop-blur rounded-2xl p-5 border border-blue-500/30">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-blue-400 flex-shrink-0 mt-1" />
            <div>
              <h4 className="text-white font-bold mb-2">Consejos útiles:</h4>
              <ul className="text-gray-300 text-sm space-y-2">
                <li>• Las flechas amarillas (→ ←) indican el flujo de tráfico horizontal</li>
                <li>• Las flechas azules (↑ ↓) indican el flujo vertical en los bloques</li>
                <li>• Las líneas blancas delimitan cada espacio de estacionamiento</li>
                <li>• Respeta siempre el sentido de circulación señalizado</li>
                {cellData.tipo === 'electrico' && (
                  <li className="text-green-400">• Tu espacio tiene cargador eléctrico disponible ⚡</li>
                )}
                {cellData.tipo === 'pmr' && (
                  <li className="text-blue-400">• Este es un espacio reservado para personas con movilidad reducida ♿</li>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Advertencia de tiempo */}
        {timeRemaining < 300 && (
          <div className="mt-4 bg-gradient-to-r from-red-900/40 to-orange-900/40 backdrop-blur rounded-2xl p-5 border-2 border-red-500/50 animate-pulse">
            <div className="flex items-center gap-3">
              <Clock className="w-7 h-7 text-red-400" />
              <div>
                <h4 className="text-white font-bold mb-1">⚠️ ¡Apúrate!</h4>
                <p className="text-gray-300 text-sm">
                  Te quedan menos de 5 minutos. Si no confirmas tu llegada a tiempo, la reserva se cancelará automáticamente.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NavigationView;