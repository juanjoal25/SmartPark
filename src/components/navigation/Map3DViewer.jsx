import React, { useRef, useState, useEffect, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Html } from '@react-three/drei';
import * as THREE from 'three';
import { 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  RotateCcw,
  MapPin,
  Info,
  Clock,
  AlertCircle,
  Navigation as NavigationIcon
} from 'lucide-react';
import { ref, onValue } from 'firebase/database';
import { rtdb } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';

// Error Boundary
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error en Map3DViewer:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-red-900/40 border-2 border-red-500/50 rounded-2xl p-8 text-center">
          <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-white mb-2">Error al cargar el mapa 3D</h3>
          <p className="text-gray-300 mb-4">Hubo un problema al renderizar el mapa 3D. Por favor recarga la página.</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-all"
          >
            Recargar Página
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// CELDA 3D - MUCHO MÁS GRANDE
const ParkingCell = ({ position, cellData, isTarget, cellId }) => {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current && isTarget) {
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.3 + 0.5;
    }
  });

  const getCellColor = () => {
    if (isTarget) return '#10b981';
    if (!cellData) return '#6b7280';
    if (cellData.estado === 'ocupado') return '#ef4444';
    if (cellData.estado === 'reservado') return '#f59e0b';
    if (cellData.tipo === 'electrico') return '#10b981';
    if (cellData.tipo === 'pmr') return '#3b82f6';
    return '#8b5cf6';
  };

  return (
    <group position={position}>
      {/* CELDA MUY GRANDE: 2.0 x 0.5 x 2.0 */}
      <mesh
        ref={meshRef}
        position={[0, 0.5, 0]}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <boxGeometry args={[2.0, 0.5, 2.0]} />
        <meshStandardMaterial 
          color={getCellColor()} 
          emissive={isTarget ? '#10b981' : '#000000'}
          emissiveIntensity={isTarget ? 1 : 0}
          roughness={0.3}
          metalness={0.7}
        />
      </mesh>
      
      {/* LÍNEAS DE DEMARCACIÓN MUY GRUESAS */}
      <group position={[0, 0.52, 0]}>
        <mesh position={[-0.85, 0, 0]}>
          <boxGeometry args={[0.15, 0.06, 1.7]} />
          <meshStandardMaterial color="#ffffff" opacity={0.8} transparent />
        </mesh>
        <mesh position={[0.85, 0, 0]}>
          <boxGeometry args={[0.15, 0.06, 1.7]} />
          <meshStandardMaterial color="#ffffff" opacity={0.8} transparent />
        </mesh>
      </group>
      
      {/* ETIQUETA MUY GRANDE - SIEMPRE VISIBLE */}
      <Html position={[0, 2, 0]} center>
        <div className={`${isTarget ? 'bg-green-600 border-green-300' : 'bg-black/90 border-white/40'} px-6 py-3 rounded-2xl text-white font-black whitespace-nowrap shadow-2xl border-3 text-2xl`}>
          {cellId}
        </div>
      </Html>

      {/* INDICADORES MUY GRANDES */}
      {cellData?.tipo === 'electrico' && !isTarget && (
        <Html position={[0, 1.2, 0]} center>
          <div className="text-5xl drop-shadow-lg">⚡</div>
        </Html>
      )}

      {cellData?.tipo === 'pmr' && !isTarget && (
        <Html position={[0, 1.2, 0]} center>
          <div className="text-5xl drop-shadow-lg">♿</div>
        </Html>
      )}

      {/* MARCADOR OBJETIVO MUY GRANDE */}
      {isTarget && (
        <>
          <mesh position={[0, 2.5, 0]} rotation={[0, 0, 0]}>
            <coneGeometry args={[0.5, 1.5, 8]} />
            <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1.2} />
          </mesh>
          {/* ANILLO PULSANTE MUY GRANDE */}
          <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.5, 1.8, 32]} />
            <meshBasicMaterial color="#10b981" transparent opacity={0.7} />
          </mesh>
        </>
      )}
    </group>
  );
};

// FLECHAS MUY GRANDES
const DirectionArrow = ({ position, rotation, color = '#fbbf24', label }) => {
  const groupRef = useRef();

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 3) * 0.2 + position[1];
    }
  });

  return (
    <group ref={groupRef} position={position} rotation={rotation}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.6, 1.5, 8]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0, -0.6, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 1.2, 16]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
      </mesh>
      {label && (
        <Html position={[0, -1.2, 0]} center>
          <div className="text-white text-2xl font-black bg-black/80 px-4 py-2 rounded-xl border-2 border-white/40 shadow-2xl">
            {label}
          </div>
        </Html>
      )}
    </group>
  );
};

// RUTA ANIMADA MUY VISIBLE
const AnimatedPath = ({ points, progress, color = '#10b981' }) => {
  const lineRef = useRef();

  useEffect(() => {
    if (lineRef.current && points.length > 0) {
      const visiblePoints = Math.floor(points.length * progress);
      const geometry = new THREE.BufferGeometry().setFromPoints(
        points.slice(0, Math.max(1, visiblePoints)).map(p => new THREE.Vector3(...p))
      );
      if (lineRef.current.geometry) {
        lineRef.current.geometry.dispose();
      }
      lineRef.current.geometry = geometry;
    }
  }, [progress, points]);

  return (
    <line ref={lineRef}>
      <bufferGeometry />
      <lineBasicMaterial color={color} linewidth={10} />
    </line>
  );
};

// ETIQUETAS DE ZONA MUY GRANDES
const ZoneLabel = ({ position, text, color = '#8b5cf6' }) => {
  return (
    <Html position={position} center>
      <div className="text-white font-black text-3xl bg-black/90 px-8 py-4 rounded-2xl shadow-2xl border-3 border-white/40" style={{ color }}>
        {text}
      </div>
    </Html>
  );
};

// ESCENA PRINCIPAL - ESPACIADO MUY GRANDE
const ParkingScene = ({ targetCell, pathProgress, cellsData }) => {
  // ESPACIADO MUY GRANDE: 2.5
  const cellSpacing = 2.5;

  // Layout con espaciado muy grande
  const cellPositions = {
    // FILA SUPERIOR (A001-A015)
    ...Array.from({ length: 15 }, (_, i) => ({
      id: `A${String(i + 1).padStart(3, '0')}`,
      position: [(i - 7) * cellSpacing, 0, -20]
    })).reduce((acc, cell) => ({ ...acc, [cell.id]: cell.position }), {}),

    // COLUMNA IZQUIERDA (A016-A020)
    ...Array.from({ length: 5 }, (_, i) => ({
      id: `A${String(i + 16).padStart(3, '0')}`,
      position: [-20 * cellSpacing, 0, (-12 + i * 2.5) * cellSpacing]
    })).reduce((acc, cell) => ({ ...acc, [cell.id]: cell.position }), {}),

    // BLOQUE IZQUIERDO (A021-A030)
    ...Array.from({ length: 10 }, (_, i) => {
      const row = Math.floor(i / 2);
      const col = i % 2;
      return {
        id: `A${String(i + 21).padStart(3, '0')}`,
        position: [(-15 + col * 2.5) * cellSpacing, 0, (-12 + row * 2.5) * cellSpacing]
      };
    }).reduce((acc, cell) => ({ ...acc, [cell.id]: cell.position }), {}),

    // BLOQUE CENTRO (A031-A040)
    ...Array.from({ length: 10 }, (_, i) => {
      const row = Math.floor(i / 2);
      const col = i % 2;
      return {
        id: `A${String(i + 31).padStart(3, '0')}`,
        position: [(-7 + col * 2.5) * cellSpacing, 0, (-12 + row * 2.5) * cellSpacing]
      };
    }).reduce((acc, cell) => ({ ...acc, [cell.id]: cell.position }), {}),

    // BLOQUE DERECHO (A041-A050)
    ...Array.from({ length: 10 }, (_, i) => {
      const row = Math.floor(i / 2);
      const col = i % 2;
      return {
        id: `A${String(i + 41).padStart(3, '0')}`,
        position: [(1 + col * 2.5) * cellSpacing, 0, (-12 + row * 2.5) * cellSpacing]
      };
    }).reduce((acc, cell) => ({ ...acc, [cell.id]: cell.position }), {}),

    // COLUMNA DERECHA (A051-A055)
    ...Array.from({ length: 5 }, (_, i) => ({
      id: `A${String(i + 51).padStart(3, '0')}`,
      position: [20 * cellSpacing, 0, (-12 + i * 2.5) * cellSpacing]
    })).reduce((acc, cell) => ({ ...acc, [cell.id]: cell.position }), {}),

    // FILA INFERIOR (A056-A070)
    ...Array.from({ length: 15 }, (_, i) => ({
      id: `A${String(i + 56).padStart(3, '0')}`,
      position: [(i - 7) * cellSpacing, 0, 20]
    })).reduce((acc, cell) => ({ ...acc, [cell.id]: cell.position }), {})
  };

  // Generar ruta
  const generatePath = () => {
    const start = [-23, 0.8, -23];
    const targetPos = cellPositions[targetCell];
    
    if (!targetPos) return [start];

    const [tx, ty, tz] = targetPos;
    const path = [start];

    if (tz < -15) {
      path.push([-17, 0.8, -20]);
      path.push([tx, 0.8, -20]);
      path.push([tx, 0.8, tz]);
    } else if (tx < -17) {
      path.push([-20, 0.8, -17]);
      path.push([-20, 0.8, tz]);
      path.push([tx, 0.8, tz]);
    } else if (tx > 17) {
      path.push([0, 0.8, -12]);
      path.push([20, 0.8, -12]);
      path.push([20, 0.8, tz]);
      path.push([tx, 0.8, tz]);
    } else if (tz > 15) {
      path.push([0, 0.8, 12]);
      path.push([tx, 0.8, 17]);
      path.push([tx, 0.8, tz]);
    } else {
      path.push([-10, 0.8, -10]);
      path.push([tx, 0.8, -10]);
      path.push([tx, 0.8, tz]);
    }

    return path;
  };

  const pathPoints = generatePath();

  // FLECHAS MUY GRANDES
  const arrows = [
    { position: [-12, 1, -20], rotation: [0, -Math.PI / 2, 0], label: '←' },
    { position: [-5, 1, -20], rotation: [0, -Math.PI / 2, 0], label: '←' },
    { position: [2, 1, -20], rotation: [0, -Math.PI / 2, 0], label: '←' },
    { position: [-20, 1, -7], rotation: [0, 0, 0], label: '↓' },
    { position: [-20, 1, 0], rotation: [0, 0, 0], label: '↓' },
    { position: [-12, 1, -5], rotation: [0, Math.PI, 0], label: '↑' },
    { position: [-5, 1, -5], rotation: [0, Math.PI, 0], label: '↑' },
    { position: [2, 1, -5], rotation: [0, Math.PI, 0], label: '↑' },
    { position: [-10, 1, 19], rotation: [0, Math.PI / 2, 0], label: '→' },
    { position: [0, 1, 19], rotation: [0, Math.PI / 2, 0], label: '→' },
    { position: [10, 1, 19], rotation: [0, Math.PI / 2, 0], label: '→' }
  ];

  return (
    <>
      {/* ILUMINACIÓN MUY INTENSA */}
      <ambientLight intensity={1} />
      <directionalLight position={[25, 30, 10]} intensity={2} castShadow />
      <pointLight position={[0, 15, 0]} intensity={1.5} color="#8b5cf6" />
      <pointLight position={[-25, 10, -25]} intensity={1} color="#3b82f6" />
      <pointLight position={[25, 10, 25]} intensity={1} color="#10b981" />
      <spotLight position={[0, 40, 0]} angle={0.5} intensity={1.5} castShadow />

      {/* PISO MUY GRANDE */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#111827" roughness={0.9} metalness={0.1} />
      </mesh>

      {/* GRID MUY GRANDE Y VISIBLE */}
      <gridHelper args={[100, 60, '#6b7280', '#374151']} position={[0, 0, 0]} />

      {/* LÍNEAS DE DELIMITACIÓN MUY GRUESAS */}
      <group>
        <mesh position={[0, 0.05, -20]}>
          <boxGeometry args={[40, 0.12, 0.3]} />
          <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[0, 0.05, 20]}>
          <boxGeometry args={[40, 0.12, 0.3]} />
          <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[-20, 0.05, 0]}>
          <boxGeometry args={[0.3, 0.12, 40]} />
          <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[20, 0.05, 0]}>
          <boxGeometry args={[0.3, 0.12, 40]} />
          <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.6} />
        </mesh>
      </group>

      {/* RENDERIZAR CELDAS */}
      {Object.entries(cellPositions).map(([cellId, position]) => (
        <ParkingCell
          key={cellId}
          position={position}
          cellId={cellId}
          cellData={cellsData?.[cellId]}
          isTarget={cellId === targetCell}
        />
      ))}

      {/* MARCADOR DE ENTRADA MUY GRANDE */}
      <group position={[-23, 0, -23]}>
        <mesh>
          <boxGeometry args={[4, 0.8, 4]} />
          <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={0.7} />
        </mesh>
        <Html position={[0, 2.5, 0]} center>
          <div className="bg-green-600 text-white font-black text-3xl px-10 py-5 rounded-2xl shadow-2xl border-4 border-white/50 whitespace-nowrap">
            🚗 ENTRADA/SALIDA
          </div>
        </Html>
      </group>

      {/* FLECHAS DIRECCIONALES */}
      {arrows.map((arrow, index) => (
        <DirectionArrow
          key={`arrow-${index}`}
          position={arrow.position}
          rotation={arrow.rotation}
          color="#fbbf24"
          label={arrow.label}
        />
      ))}

      {/* ETIQUETAS DE ZONAS MUY GRANDES */}
      <ZoneLabel position={[0, 4, -20]} text="ZONA NORTE" color="#60a5fa" />
      <ZoneLabel position={[-18, 4, 0]} text="ZONA OESTE" color="#a78bfa" />
      <ZoneLabel position={[-11, 4, 0]} text="BLOQUE A" color="#8b5cf6" />
      <ZoneLabel position={[-3, 4, 0]} text="BLOQUE B" color="#8b5cf6" />
      <ZoneLabel position={[4, 4, 0]} text="BLOQUE C" color="#8b5cf6" />
      <ZoneLabel position={[18, 4, 0]} text="ZONA ESTE" color="#34d399" />
      <ZoneLabel position={[0, 4, 20]} text="ZONA SUR" color="#fbbf24" />

      {/* RUTA ANIMADA MUY VISIBLE */}
      {pathPoints.length > 1 && (
        <>
          <AnimatedPath points={pathPoints} progress={pathProgress} color="#10b981" />
          {pathPoints.slice(0, Math.floor(pathPoints.length * pathProgress)).map((point, i) => (
            <mesh key={`path-point-${i}`} position={point}>
              <sphereGeometry args={[0.4, 16, 16]} />
              <meshStandardMaterial color="#10b981" emissive="#10b981" emissiveIntensity={1} />
            </mesh>
          ))}
        </>
      )}

      {/* INDICADOR DE DESTINO MUY GRANDE */}
      {cellPositions[targetCell] && (
        <group position={[cellPositions[targetCell][0], 5, cellPositions[targetCell][2]]}>
          <Html center>
            <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white font-black text-4xl px-12 py-6 rounded-full shadow-2xl border-4 border-white/70 animate-bounce">
              🎯 TU ESPACIO
            </div>
          </Html>
        </group>
      )}
    </>
  );
};

// COMPONENTE PRINCIPAL - PANTALLA CASI COMPLETA
const Map3DViewer = ({ blockId, floorId, cellId }) => {
  const { user } = useAuth();
  const [zoom, setZoom] = useState(45); // ZOOM INICIAL MUY CERCA
  const [pathProgress, setPathProgress] = useState(0);
  const [cellsData, setCellsData] = useState(null);
  const [viewMode, setViewMode] = useState('overview');
  const [isRotating, setIsRotating] = useState(false);
  const controlsRef = useRef();

  useEffect(() => {
    if (!blockId || !floorId) return;

    const cellsRef = ref(rtdb, `parking/blocks/${blockId}/floors/${floorId}/cells`);
    const unsubscribe = onValue(cellsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setCellsData(data);
      }
    });

    return () => unsubscribe();
  }, [blockId, floorId]);

  useEffect(() => {
    const interval = setInterval(() => {
      setPathProgress((prev) => {
        if (prev >= 1) return 1;
        return prev + 0.01;
      });
    }, 50);

    return () => clearInterval(interval);
  }, []);

  const handleZoomIn = () => {
    setZoom((prev) => Math.max(25, prev - 5));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.min(70, prev + 5));
  };

  const handleResetView = () => {
    setZoom(45);
    setViewMode('overview');
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  const handleViewChange = (mode) => {
    setViewMode(mode);
    if (!controlsRef.current) return;

    const controls = controlsRef.current;
    switch (mode) {
      case 'top':
        controls.reset();
        controls.object.position.set(0, 60, 0.1);
        controls.object.lookAt(0, 0, 0);
        break;
      case 'side':
        controls.reset();
        controls.object.position.set(50, 20, 0);
        controls.object.lookAt(0, 0, 0);
        break;
      case 'diagonal':
        controls.reset();
        controls.object.position.set(45, 30, 45);
        controls.object.lookAt(0, 0, 0);
        break;
      default:
        controls.reset();
    }
  };

  const toggleRotation = () => {
    setIsRotating(!isRotating);
    if (controlsRef.current) {
      controlsRef.current.autoRotate = !isRotating;
    }
  };

  return (
    // PANTALLA CASI COMPLETA - height: calc(100vh - 200px)
    <div className="relative w-full bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-3xl overflow-hidden border-2 border-gray-700 shadow-2xl" style={{ height: 'calc(100vh - 200px)' }}>
      {/* Canvas de Three.js - PANTALLA COMPLETA */}
      <Canvas 
        shadows
        gl={{ 
          antialias: true,
          alpha: false,
          powerPreference: "high-performance"
        }}
        onCreated={({ gl }) => {
          gl.setClearColor('#111827');
        }}
      >
        <Suspense fallback={null}>
          <PerspectiveCamera makeDefault position={[zoom, zoom * 0.6, zoom]} fov={70} />
          <OrbitControls
            ref={controlsRef}
            enablePan={true}
            enableZoom={true}
            enableRotate={true}
            minDistance={25}
            maxDistance={70}
            maxPolarAngle={Math.PI / 2.1}
            target={[0, 0, 0]}
            autoRotate={isRotating}
            autoRotateSpeed={2}
          />
          <ParkingScene 
            targetCell={cellId} 
            pathProgress={pathProgress}
            cellsData={cellsData}
          />
        </Suspense>
      </Canvas>

      {/* CONTROLES - MÁS GRANDES */}
      <div className="absolute top-6 left-6 space-y-4">
        <div className="bg-black/90 backdrop-blur-xl rounded-2xl p-5 border-2 border-white/20 shadow-2xl">
          <div className="flex flex-col gap-3">
            <button onClick={handleZoomIn} className="p-5 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl transition-all group" title="Acercar">
              <ZoomIn className="w-8 h-8 group-hover:scale-110 transition-transform" />
            </button>
            <button onClick={handleZoomOut} className="p-5 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl transition-all group" title="Alejar">
              <ZoomOut className="w-8 h-8 group-hover:scale-110 transition-transform" />
            </button>
            <div className="h-px bg-white/30 my-2" />
            <button onClick={handleResetView} className="p-5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl transition-all group" title="Vista predeterminada">
              <Maximize2 className="w-8 h-8 group-hover:scale-110 transition-transform" />
            </button>
            <button onClick={toggleRotation} className={`p-5 ${isRotating ? 'bg-green-600' : 'bg-gray-600'} hover:bg-green-700 text-white rounded-2xl transition-all group`} title={isRotating ? 'Detener rotación' : 'Rotar automáticamente'}>
              <RotateCcw className={`w-8 h-8 ${isRotating ? 'animate-spin' : ''} group-hover:scale-110 transition-transform`} />
            </button>
          </div>
        </div>

        <div className="bg-black/90 backdrop-blur-xl rounded-2xl p-5 border-2 border-white/20 shadow-2xl">
          <p className="text-white text-base font-bold mb-3 px-1">VISTA</p>
          <div className="flex flex-col gap-3">
            <button onClick={() => handleViewChange('overview')} className={`px-5 py-4 ${viewMode === 'overview' ? 'bg-purple-600' : 'bg-gray-700'} hover:bg-purple-700 text-white rounded-xl text-base font-bold transition-all`}>
              General
            </button>
            <button onClick={() => handleViewChange('top')} className={`px-5 py-4 ${viewMode === 'top' ? 'bg-purple-600' : 'bg-gray-700'} hover:bg-purple-700 text-white rounded-xl text-base font-bold transition-all`}>
              Superior
            </button>
            <button onClick={() => handleViewChange('diagonal')} className={`px-5 py-4 ${viewMode === 'diagonal' ? 'bg-purple-600' : 'bg-gray-700'} hover:bg-purple-700 text-white rounded-xl text-base font-bold transition-all`}>
              Diagonal
            </button>
          </div>
        </div>
      </div>

      {/* INFORMACIÓN DEL ESPACIO - MÁS GRANDE */}
      <div className="absolute top-6 right-6 bg-black/90 backdrop-blur-xl rounded-2xl p-8 border-2 border-white/20 shadow-2xl max-w-md">
        <div className="flex items-center gap-5 mb-5">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
            <MapPin className="w-9 h-9 text-white" />
          </div>
          <div>
            <h3 className="text-white font-black text-3xl">Espacio {cellId}</h3>
            <p className="text-gray-400 text-base">{blockId} - Piso {floorId.split('_')[1]}</p>
          </div>
        </div>

        {cellsData?.[cellId] && (
          <div className="space-y-4">
            <div className="flex items-center justify-between px-5 py-4 bg-white/5 rounded-xl">
              <span className="text-gray-400 text-lg">Estado:</span>
              <span className={`font-bold text-lg ${
                cellsData[cellId].estado === 'libre' ? 'text-green-400' :
                cellsData[cellId].estado === 'ocupado' ? 'text-red-400' :
                'text-yellow-400'
              }`}>
                {cellsData[cellId].estado.toUpperCase()}
              </span>
            </div>

            {cellsData[cellId].tipo && (
              <div className="flex items-center justify-between px-5 py-4 bg-white/5 rounded-xl">
                <span className="text-gray-400 text-lg">Tipo:</span>
                <span className="text-white font-bold text-lg">
                  {cellsData[cellId].tipo === 'electrico' ? '⚡ Eléctrico' :
                   cellsData[cellId].tipo === 'pmr' ? '♿ PMR' :
                   '🚗 Estándar'}
                </span>
              </div>
            )}

            {cellsData[cellId].reservadoPor === user?.uid && (
              <div className="px-5 py-4 bg-green-900/30 border-2 border-green-500/30 rounded-xl">
                <p className="text-green-400 text-base font-bold text-center">
                  ✓ Reservado por ti
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* INDICADOR DE PROGRESO - MÁS GRANDE */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-black/90 backdrop-blur-xl rounded-full px-10 py-5 border-2 border-white/20 shadow-2xl">
        <div className="flex items-center gap-5">
          <NavigationIcon className="w-8 h-8 text-green-400" />
          <div>
            <p className="text-white text-lg font-bold">Ruta cargada</p>
            <div className="w-56 h-4 bg-gray-700 rounded-full mt-2 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-300"
                style={{ width: `${pathProgress * 100}%` }}
              />
            </div>
          </div>
          <span className="text-green-400 font-bold text-2xl">{Math.round(pathProgress * 100)}%</span>
        </div>
      </div>

      {/* LEYENDA - MÁS GRANDE */}
      <div className="absolute bottom-8 right-8 bg-black/90 backdrop-blur-xl rounded-2xl p-6 border-2 border-white/20 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <Info className="w-6 h-6 text-blue-400" />
          <p className="text-white text-base font-bold">LEYENDA</p>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded bg-green-500 border-2 border-white/40"></div>
            <span className="text-gray-300 text-base">Tu espacio / Libre</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded bg-red-500 border-2 border-white/40"></div>
            <span className="text-gray-300 text-base">Ocupado</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded bg-yellow-500 border-2 border-white/40"></div>
            <span className="text-gray-300 text-base">Reservado</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded bg-purple-500 border-2 border-white/40"></div>
            <span className="text-gray-300 text-base">Estándar</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded bg-blue-500 border-2 border-white/40"></div>
            <span className="text-gray-300 text-base">PMR ♿</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded bg-green-600 border-2 border-white/40"></div>
            <span className="text-gray-300 text-base">Eléctrico ⚡</span>
          </div>
        </div>
      </div>

      {/* INDICADOR DE CARGA */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        {pathProgress < 0.1 && (
          <div className="bg-black/95 px-10 py-8 rounded-3xl border-2 border-white/30 shadow-2xl">
            <div className="flex items-center gap-5">
              <Clock className="w-10 h-10 text-blue-400 animate-spin" />
              <p className="text-white font-bold text-2xl">Cargando mapa 3D...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Wrapper con Error Boundary
const Map3DViewerWrapper = (props) => {
  return (
    <ErrorBoundary>
      <Map3DViewer {...props} />
    </ErrorBoundary>
  );
};

export default Map3DViewerWrapper;