import React from 'react';
import { Car, Zap, Accessibility } from 'lucide-react';

const ParkingCell = ({ cell, isSelected, onClick }) => {
  const getStatusColor = () => {
    if (cell.estado === 'ocupado') return 'bg-red-500 border-red-600';
    if (cell.estado === 'reservado') return 'bg-yellow-500 border-yellow-600';
    if (cell.tipo === 'electrico') return 'bg-green-500 border-green-600';
    if (cell.tipo === 'pmr') return 'bg-blue-500 border-blue-600';
    return 'bg-purple-500 border-purple-600';
  };

  const getIcon = () => {
    if (cell.tipo === 'electrico') return <Zap className="w-4 h-4" />;
    if (cell.tipo === 'pmr') return <Accessibility className="w-4 h-4" />;
    return <Car className="w-4 h-4" />;
  };

  return (
    <button
      onClick={onClick}
      disabled={cell.estado === 'ocupado'}
      className={`
        relative w-16 h-20 rounded-lg border-2 transition-all
        ${getStatusColor()}
        ${isSelected ? 'ring-4 ring-purple-300 scale-110' : ''}
        ${cell.estado === 'ocupado' ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 cursor-pointer'}
        flex flex-col items-center justify-center text-white font-bold
      `}
    >
      <div className="mb-1">{getIcon()}</div>
      <span className="text-xs">{cell.id}</span>
    </button>
  );
};

export default ParkingCell;