import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  FaArrowLeft, 
  FaArrowRight, 
  FaArrowUp, 
  FaArrowDown 
} from 'react-icons/fa';
import { 
  ArrowLeft, 
  Navigation, 
  Search, 
  X, 
  ZoomIn, 
  ZoomOut,
  Maximize2,
  Info,
  MapPin,
  Compass
} from 'lucide-react';
import { ref, onValue, set } from 'firebase/database';
import { rtdb } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import FloorSelector from './FloorSelector';
import toast from 'react-hot-toast';

const IndoorMap = () => {
  const navigate = useNavigate();
  const { blockId } = useParams();
  const { user } = useAuth();
  
  const [selectedFloor, setSelectedFloor] = useState('floor_1');
  const [cells, setCells] = useState({});
  const [selectedCell, setSelectedCell] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [zoom, setZoom] = useState(0.9);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    if (!blockId || !selectedFloor) {
      setLoading(false);
      return;
    }

    const cellsRef = ref(rtdb, `parking/blocks/${blockId}/floors/${selectedFloor}/cells`);
    
    const unsubscribe = onValue(cellsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setCells(data);
      } else {
        setCells({});
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [blockId, selectedFloor]);

  const getParkingSpots = () => {
    const cellArray = Object.entries(cells).map(([id, data]) => ({
      id,
      ...data
    }));

    let filtered = cellArray;

    if (searchQuery) {
      filtered = filtered.filter(cell => 
        cell.id.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterType !== 'all') {
      if (filterType === 'libre') {
        filtered = filtered.filter(cell => cell.estado === 'libre');
      } else if (filterType === 'ocupado') {
        filtered = filtered.filter(cell => cell.estado === 'ocupado');
      } else {
        filtered = filtered.filter(cell => cell.tipo === filterType);
      }
    }

    const sorted = filtered.sort((a, b) => a.id.localeCompare(b.id));

    return {
      topRow: sorted.slice(0, 15),        
      leftColumn: sorted.slice(15, 20),   
      leftBlock: sorted.slice(20, 30),    
      centerBlock: sorted.slice(30, 40),  
      rightBlock: sorted.slice(40, 50),   
      rightColumn: sorted.slice(50, 55),  
      bottomRow: sorted.slice(55, 70)     
    };
  };

  const handleCellClick = (cell) => {
    if (!cell) return;
    
    if (cell.estado === 'ocupado') {
      toast.error('Esta celda ya está ocupada', {
        icon: '🚫',
        style: {
          borderRadius: '16px',
          background: '#1F2937',
          color: '#fff',
          border: '2px solid #EF4444'
        },
      });
      return;
    }
    if (cell.estado === 'reservado' && cell.userId !== user.uid) {
      toast.error('Esta celda está reservada por otro usuario', {
        icon: '⚠️',
        style: {
          borderRadius: '16px',
          background: '#1F2937',
          color: '#fff',
          border: '2px solid #F59E0B'
        },
      });
      return;
    }
    setSelectedCell(cell);
  };

  const handleAssignCell = async () => {
    if (!selectedCell) return;

    try {
      const cellRef = ref(rtdb, `parking/blocks/${blockId}/floors/${selectedFloor}/cells/${selectedCell.id}`);
      const expirationTime = Date.now() + (15 * 60 * 1000);
      
      await set(cellRef, {
        ...selectedCell,
        estado: 'reservado',
        userId: user.uid,
        assignedAt: new Date().toISOString(),
        expiresAt: new Date(expirationTime).toISOString()
      });

      toast.success('¡Celda asignada exitosamente! 🎉', {
        duration: 4000,
        style: {
          borderRadius: '16px',
          background: '#059669',
          color: '#fff',
          fontSize: '16px',
          fontWeight: 'bold'
        },
      });
      
      navigate(`/navigate/${blockId}/${selectedFloor}/${selectedCell.id}`);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error al asignar celda');
    }
  };

  const scrollToCell = (cellId) => {
    const element = document.getElementById(`cell-${cellId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const cell = Object.values(cells).find(c => c.id === cellId);
      if (cell) {
        setTimeout(() => handleCellClick(cell), 500);
      }
    }
  };

  const ParkingSpot = ({ cell, gridRow, gridColumn }) => {
    if (!cell) return null;

    const getCellColor = () => {
      if (cell.estado === 'ocupado') return 'from-red-500 to-red-600';
      if (cell.estado === 'reservado') {
        if (cell.userId === user.uid) return 'from-yellow-500 to-orange-500';
        return 'from-orange-500 to-orange-600';
      }
      if (cell.tipo === 'electrico') return 'from-green-500 to-emerald-600';
      if (cell.tipo === 'pmr') return 'from-blue-500 to-blue-600';
      return 'from-purple-500 to-purple-600';
    };

    const isDisabled = cell.estado === 'ocupado' || (cell.estado === 'reservado' && cell.userId !== user.uid);
    const isSelected = selectedCell?.id === cell.id;

    return (
      <div
        id={`cell-${cell.id}`}
        onClick={() => !isDisabled && handleCellClick(cell)}
        className={`bg-gradient-to-br ${getCellColor()} border-2 border-gray-900 rounded-xl flex flex-col items-center justify-center
          font-black text-white shadow-2xl relative overflow-hidden group
          ${isDisabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:scale-125 hover:shadow-[0_0_30px_rgba(147,51,234,0.6)] hover:z-50'}
          ${isSelected ? 'ring-4 ring-yellow-400 scale-125 z-50 shadow-[0_0_40px_rgba(251,191,36,0.8)]' : ''}
          transition-all duration-300 transform`}
        style={{
          gridRow,
          gridColumn
        }}
      >
        {/* Efecto de brillo animado */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        {/* Puntos de luz en las esquinas */}
        {!isDisabled && (
          <>
            <div className="absolute top-1 left-1 w-1.5 h-1.5 bg-white/60 rounded-full"></div>
            <div className="absolute top-1 right-1 w-1.5 h-1.5 bg-white/60 rounded-full"></div>
            <div className="absolute bottom-1 left-1 w-1.5 h-1.5 bg-white/60 rounded-full"></div>
            <div className="absolute bottom-1 right-1 w-1.5 h-1.5 bg-white/60 rounded-full"></div>
          </>
        )}

        {/* ID de la celda */}
        <span className="relative z-10 text-base drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
          {cell.id}
        </span>

        {/* Indicador de estado visual */}
        {cell.estado === 'libre' && (
          <div className="absolute top-1 right-1 w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse shadow-lg"></div>
        )}
        
        {/* Íconos de tipo */}
        {cell.tipo === 'electrico' && (
          <span className="absolute bottom-1 right-1 text-xs bg-black/40 backdrop-blur-sm rounded-full w-5 h-5 flex items-center justify-center shadow-lg">
            ⚡
          </span>
        )}
        {cell.tipo === 'pmr' && (
          <span className="absolute bottom-1 right-1 text-xs bg-black/40 backdrop-blur-sm rounded-full w-5 h-5 flex items-center justify-center shadow-lg">
            ♿
          </span>
        )}
        
        {/* Badge de usuario */}
        {cell.estado === 'reservado' && cell.userId === user.uid && (
          <div className="absolute -top-2 -right-2 w-7 h-7 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center border-2 border-white shadow-2xl animate-bounce">
            <span className="text-xs">👤</span>
          </div>
        )}

        {/* Líneas de demarcación */}
        <div className="absolute left-2 top-2 w-0.5 h-8 bg-white/20 rounded-full"></div>
        <div className="absolute right-2 top-2 w-0.5 h-8 bg-white/20 rounded-full"></div>
      </div>
    );
  };

  const Arrow = ({ direction, gridRow, gridColumn }) => {
    const ArrowIcon = {
      left: FaArrowLeft,
      right: FaArrowRight,
      up: FaArrowUp,
      down: FaArrowDown
    }[direction];

    const getArrowColor = () => {
      if (direction === 'up' || direction === 'down') return 'text-blue-400';
      return 'text-yellow-400';
    };

    return (
      <div
        className={`flex items-center justify-center ${getArrowColor()} text-3xl drop-shadow-[0_0_10px_currentColor] animate-pulse`}
        style={{
          gridRow,
          gridColumn
        }}
      >
        <ArrowIcon />
      </div>
    );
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
          <p className="text-white font-bold text-2xl mb-2 animate-pulse">Cargando parqueadero</p>
          <p className="text-gray-400">Preparando tu experiencia...</p>
        </div>
      </div>
    );
  }

  const spots = getParkingSpots();
  const totalCells = Object.values(cells).length;
  const availableCells = Object.values(cells).filter(c => c.estado === 'libre').length;
  const occupancyRate = Math.round(((totalCells - availableCells) / totalCells) * 100);

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 overflow-hidden">
      {/* Header Premium */}
      <div className="bg-gradient-to-r from-gray-800/95 via-gray-900/95 to-gray-800/95 backdrop-blur-xl shadow-2xl border-b-2 border-purple-500/30 flex-shrink-0 z-20">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={() => navigate('/map')}
              className="flex items-center gap-3 px-5 py-2.5 bg-gradient-to-r from-gray-700 to-gray-600 text-white rounded-xl hover:from-gray-600 hover:to-gray-500 transition-all shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-semibold">Volver</span>
            </button>

            <div className="text-center">
              <h1 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 mb-2 drop-shadow-lg">
                {blockId?.replace('_', ' ').toUpperCase()}
              </h1>
              <div className="flex items-center gap-4 justify-center">
                <div className="flex items-center gap-2 bg-gradient-to-r from-green-900/40 to-emerald-900/40 px-4 py-1.5 rounded-full border border-green-500/30 backdrop-blur">
                  <div className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50"></div>
                  <span className="text-green-400 font-bold text-sm">{availableCells} disponibles</span>
                </div>
                <div className="flex items-center gap-2 bg-gradient-to-r from-blue-900/40 to-cyan-900/40 px-4 py-1.5 rounded-full border border-blue-500/30 backdrop-blur">
                  <Compass className="w-4 h-4 text-blue-400" />
                  <span className="text-blue-400 font-bold text-sm">{totalCells} total</span>
                </div>
                <div className="flex items-center gap-2 bg-gradient-to-r from-purple-900/40 to-pink-900/40 px-4 py-1.5 rounded-full border border-purple-500/30 backdrop-blur">
                  <span className="text-purple-400 font-bold text-sm">{occupancyRate}% ocupado</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowHelp(!showHelp)}
                className={`p-2.5 rounded-xl transition-all shadow-lg ${
                  showHelp 
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white' 
                    : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                }`}
                title="Ayuda"
              >
                <Info className="w-5 h-5" />
              </button>
              <button
                onClick={() => setZoom(Math.max(0.5, zoom - 0.1))}
                className="p-2.5 bg-gray-700 hover:bg-gray-600 rounded-xl transition-all shadow-lg"
              >
                <ZoomOut className="w-5 h-5 text-white" />
              </button>
              <div className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 rounded-xl font-bold text-white min-w-[70px] text-center shadow-lg">
                {Math.round(zoom * 100)}%
              </div>
              <button
                onClick={() => setZoom(Math.min(1.2, zoom + 0.1))}
                className="p-2.5 bg-gray-700 hover:bg-gray-600 rounded-xl transition-all shadow-lg"
              >
                <ZoomIn className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex-1 relative group">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 group-hover:text-purple-400 transition-colors" />
              <input
                type="text"
                placeholder="🔍 Buscar celda (ej: A042)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && searchQuery) {
                    scrollToCell(searchQuery.toUpperCase());
                  }
                }}
                className="w-full pl-12 pr-4 py-3 bg-gray-700/50 backdrop-blur border-2 border-gray-600 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent placeholder-gray-400 transition-all font-medium"
              />
              {searchQuery && (
                <button
                  onClick={() => scrollToCell(searchQuery.toUpperCase())}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-lg text-white shadow-lg transition-all"
                >
                  <MapPin className="w-4 h-4" />
                </button>
              )}
            </div>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-5 py-3 bg-gray-700/50 backdrop-blur border-2 border-gray-600 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium transition-all cursor-pointer hover:bg-gray-600/50"
            >
              <option value="all">🎯 Todos</option>
              <option value="libre">✅ Libres</option>
              <option value="ocupado">🚫 Ocupados</option>
              <option value="electrico">⚡ Eléctricos</option>
              <option value="pmr">♿ PMR</option>
            </select>
          </div>
        </div>
      </div>

      {/* Ayuda flotante */}
      {showHelp && (
        <div className="fixed top-24 right-6 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl shadow-2xl border-2 border-purple-500/30 p-6 z-50 max-w-md backdrop-blur-xl animate-slideIn">
          <button
            onClick={() => setShowHelp(false)}
            className="absolute top-3 right-3 text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Info className="w-6 h-6 text-purple-400" />
            Guía Rápida
          </h3>
          <div className="space-y-3 text-sm text-gray-300">
            <p className="flex items-start gap-2">
              <span className="text-green-400 font-bold">1.</span>
              <span><strong className="text-white">Buscar:</strong> Usa el buscador para encontrar una celda específica</span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-blue-400 font-bold">2.</span>
              <span><strong className="text-white">Filtrar:</strong> Filtra por tipo o disponibilidad</span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-purple-400 font-bold">3.</span>
              <span><strong className="text-white">Seleccionar:</strong> Click en un espacio libre para reservar</span>
            </p>
            <p className="flex items-start gap-2">
              <span className="text-yellow-400 font-bold">4.</span>
              <span><strong className="text-white">Zoom:</strong> Ajusta el tamaño del mapa con los botones +/-</span>
            </p>
          </div>
        </div>
      )}

      {/* Floor Selector */}
      <div className="bg-gray-900/50 backdrop-blur border-b border-gray-700/50 flex-shrink-0">
        <div className="container mx-auto px-6 py-3">
          <FloorSelector
            selectedFloor={selectedFloor}
            onFloorChange={setSelectedFloor}
            blockId={blockId}
          />
        </div>
      </div>

      {/* Grid del Parqueadero - COMPACTO */}
      <div className="flex-1 overflow-auto custom-scrollbar p-6">
        <div 
          className="mx-auto"
          style={{ 
            transform: `scale(${zoom})`,
            transformOrigin: 'top center',
            transition: 'transform 0.3s ease',
            maxWidth: '1200px'
          }}
        >
          <div
            className="bg-gradient-to-br from-gray-800 to-gray-900 border-4 border-gray-700 rounded-2xl relative p-8 shadow-2xl"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(16, 68px)',
              gridTemplateRows: 'repeat(10, 68px)',
              gap: '4px'
            }}
          >
            {/* Etiqueta ENTRADA/SALIDA */}
            <div
              className="flex items-center text-white font-bold text-base"
              style={{
                gridRow: '1',
                gridColumn: '1 / 3'
              }}
            >
              <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-3 py-1 rounded-lg shadow-lg">
                entrada/salida
              </div>
            </div>

            {/* Etiqueta PUNTO DE PAGO */}
            <div
              className="flex items-center justify-end text-white font-bold text-base"
              style={{
                gridRow: '10',
                gridColumn: '15 / 17'
              }}
            >
              <div className="bg-gradient-to-r from-orange-600 to-red-600 px-3 py-1 rounded-lg shadow-lg">
                punto de pago
              </div>
            </div>

            {/* FILA SUPERIOR - Flechas */}
            {[4, 6, 8, 10, 12, 14].map(col => (
              <Arrow key={`top-arrow-${col}`} direction="left" gridRow="2" gridColumn={col} />
            ))}

            {/* FILA SUPERIOR - Espacios */}
            {spots.topRow.map((cell, idx) => (
              <ParkingSpot 
                key={cell?.id || `top-${idx}`}
                cell={cell}
                gridRow="1"
                gridColumn={2 + idx}
              />
            ))}

            {/* COLUMNA IZQUIERDA - Flechas */}
            {[4, 6, 8].map(row => (
              <Arrow key={`left-arrow-${row}`} direction="down" gridRow={row} gridColumn="2" />
            ))}

            {/* COLUMNA IZQUIERDA - Espacios */}
            {spots.leftColumn.map((cell, idx) => (
              <ParkingSpot 
                key={cell?.id || `left-${idx}`}
                cell={cell}
                gridRow={4 + idx}
                gridColumn="1"
              />
            ))}

            {/* BLOQUE IZQUIERDO */}
            {[4, 6, 8].map(row => (
              <Arrow key={`left-block-arrow-${row}`} direction="up" gridRow={row} gridColumn="5" />
            ))}
            {spots.leftBlock.map((cell, idx) => {
              const row = 4 + Math.floor(idx / 2);
              const col = 3 + (idx % 2);
              return <ParkingSpot key={cell?.id || `left-block-${idx}`} cell={cell} gridRow={row} gridColumn={col} />;
            })}

            {/* BLOQUE CENTRO - MÁS CERCA */}
            {[4, 6, 8].map(row => (
              <Arrow key={`center-block-arrow-${row}`} direction="up" gridRow={row} gridColumn="7" />
            ))}
            {spots.centerBlock.map((cell, idx) => {
              const row = 4 + Math.floor(idx / 2);
              const col = 6 + (idx % 2);
              return <ParkingSpot key={cell?.id || `center-block-${idx}`} cell={cell} gridRow={row} gridColumn={col} />;
            })}

            {/* BLOQUE DERECHO - MÁS CERCA */}
            {[4, 6, 8].map(row => (
              <>
                <Arrow key={`right-block-arrow1-${row}`} direction="up" gridRow={row} gridColumn="9" />
                <Arrow key={`right-block-arrow2-${row}`} direction="up" gridRow={row} gridColumn="11" />
              </>
            ))}
            {spots.rightBlock.map((cell, idx) => {
              const row = 4 + Math.floor(idx / 2);
              const col = 8 + (idx % 2);
              return <ParkingSpot key={cell?.id || `right-block-${idx}`} cell={cell} gridRow={row} gridColumn={col} />;
            })}

            {/* COLUMNA DERECHA */}
            {spots.rightColumn.map((cell, idx) => (
              <ParkingSpot 
                key={cell?.id || `right-${idx}`}
                cell={cell}
                gridRow={4 + idx}
                gridColumn="16"
              />
            ))}

            {/* FILA INFERIOR - Flechas */}
            {[4, 6, 8, 10, 12, 14].map(col => (
              <Arrow key={`bottom-arrow-${col}`} direction="right" gridRow="9" gridColumn={col} />
            ))}

            {/* FILA INFERIOR - Espacios */}
            {spots.bottomRow.map((cell, idx) => (
              <ParkingSpot 
                key={cell?.id || `bottom-${idx}`}
                cell={cell}
                gridRow="10"
                gridColumn={2 + idx}
              />
            ))}
          </div>

          {/* Leyenda Mejorada */}
          <div className="mt-8 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 border-2 border-gray-700 shadow-2xl">
            <h3 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
              Leyenda de Colores
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[
                { color: 'from-purple-500 to-purple-600', label: 'Regular', icon: '🚗' },
                { color: 'from-green-500 to-emerald-600', label: 'Eléctrico', icon: '⚡' },
                { color: 'from-blue-500 to-blue-600', label: 'PMR', icon: '♿' },
                { color: 'from-yellow-500 to-orange-500', label: 'Tu Reserva', icon: '👤' },
                { color: 'from-red-500 to-red-600', label: 'Ocupado', icon: '🚫', opacity: 'opacity-40' }
              ].map((item, idx) => (
                <div key={idx} className="flex flex-col items-center gap-3 p-4 bg-gray-700/30 rounded-xl hover:bg-gray-700/50 transition-all cursor-default">
                  <div className={`w-14 h-10 bg-gradient-to-br ${item.color} rounded-lg shadow-lg border-2 border-gray-900 flex items-center justify-center text-xl ${item.opacity || ''}`}>
                    {item.icon}
                  </div>
                  <span className="text-white text-sm font-semibold">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Panel de Selección Ultra Premium */}
      {selectedCell && (
        <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-r from-purple-900 via-blue-900 to-purple-900 border-t-4 border-purple-500 shadow-2xl backdrop-blur-xl flex-shrink-0 z-50 animate-slideUp">
          <div className="container mx-auto px-6 py-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-5">
              <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-white to-gray-200 blur-xl opacity-60 animate-pulse"></div>
                  <div className="relative w-20 h-20 bg-gradient-to-br from-white to-gray-100 rounded-2xl flex items-center justify-center shadow-2xl transform hover:scale-110 transition-transform">
                    <span className="text-5xl">🅿️</span>
                  </div>
                </div>
                
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-3xl font-black text-white drop-shadow-lg">
                      {selectedCell.id}
                    </h3>
                    <div className="flex gap-2">
                      <span className="px-4 py-1.5 bg-white/20 backdrop-blur rounded-full text-sm font-bold text-white border border-white/30 shadow-lg">
                        {selectedCell.tipo === 'electrico' ? '⚡ Eléctrico' :
                         selectedCell.tipo === 'pmr' ? '♿ PMR' : '🚗 Regular'}
                      </span>
                      <span className="px-4 py-1.5 bg-green-500/30 backdrop-blur rounded-full text-sm font-bold text-green-300 border border-green-500/50 shadow-lg animate-pulse">
                        ✅ Disponible
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-300">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-purple-400" />
                      {selectedFloor.replace('floor_', 'Piso ')}
                    </span>
                    <span className="text-gray-500">•</span>
                    <span className="flex items-center gap-1.5">
                      <Compass className="w-4 h-4 text-blue-400" />
                      {blockId?.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedCell(null)}
                  className="px-6 py-3 bg-gray-700/80 backdrop-blur text-white rounded-xl hover:bg-gray-600/80 transition-all font-semibold flex items-center gap-2 shadow-lg border border-gray-600"
                >
                  <X className="w-5 h-5" />
                  Cancelar
                </button>
                <button
                  onClick={handleAssignCell}
                  className="group relative px-10 py-3 bg-gradient-to-r from-green-500 via-emerald-500 to-green-500 text-white rounded-xl font-black text-lg shadow-2xl overflow-hidden transform hover:scale-105 transition-all"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                  <div className="relative flex items-center gap-3">
                    <Navigation className="w-6 h-6" />
                    <span>Reservar Espacio</span>
                    <span className="text-sm font-normal bg-white/20 px-2 py-0.5 rounded-full">(15 min)</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Estilos CSS mejorados
const styles = `
  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateX(100px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }

  @keyframes slideUp {
    from {
      transform: translateY(100%);
    }
    to {
      transform: translateY(0);
    }
  }

  @keyframes pulse {
    0%, 100% {
      opacity: 1;
      transform: scale(1);
    }
    50% {
      opacity: 0.8;
      transform: scale(0.95);
    }
  }

  .animate-slideIn {
    animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .animate-slideUp {
    animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .animation-delay-150 {
    animation-delay: 150ms;
  }

  .animation-delay-300 {
    animation-delay: 300ms;
  }

  .custom-scrollbar::-webkit-scrollbar {
    width: 14px;
    height: 14px;
  }

  .custom-scrollbar::-webkit-scrollbar-track {
    background: linear-gradient(to bottom, rgba(17, 24, 39, 0.8), rgba(31, 41, 55, 0.8));
    border-radius: 10px;
    border: 2px solid rgba(55, 65, 81, 0.3);
  }

  .custom-scrollbar::-webkit-scrollbar-thumb {
    background: linear-gradient(to bottom, #9333ea, #3b82f6);
    border-radius: 10px;
    border: 3px solid rgba(17, 24, 39, 0.8);
    box-shadow: 0 0 10px rgba(147, 51, 234, 0.5);
  }

  .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: linear-gradient(to bottom, #a855f7, #60a5fa);
    box-shadow: 0 0 15px rgba(147, 51, 234, 0.8);
  }

  .custom-scrollbar::-webkit-scrollbar-corner {
    background: rgba(17, 24, 39, 0.8);
  }

  /* Animaciones adicionales para hover en celdas */
  @keyframes cellHover {
    0% {
      box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
    }
    50% {
      box-shadow: 0 20px 40px rgba(147, 51, 234, 0.6);
    }
    100% {
      box-shadow: 0 10px 20px rgba(0, 0, 0, 0.3);
    }
  }
`;

const styleSheet = document.createElement("style");
styleSheet.innerText = styles;
if (!document.head.querySelector('style[data-parking-map]')) {
  styleSheet.setAttribute('data-parking-map', 'true');
  document.head.appendChild(styleSheet);
}

export default IndoorMap;