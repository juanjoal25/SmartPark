import React from 'react';
import { 
  Calendar, 
  Clock, 
  Car, 
  MapPin, 
  User, 
  Phone, 
  Mail 
} from 'lucide-react';

const ReservationDetails = ({ reservation, onEdit, onCancel }) => {
  
  // ========== FUNCIONES DE UTILIDAD ==========
  const getStatusColor = (status) => {
    const colors = {
      active: 'bg-green-100 text-green-800 border-green-200',
      completed: 'bg-blue-100 text-blue-800 border-blue-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200'
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getStatusLabel = (status) => {
    const labels = {
      active: 'Reserva Activa',
      completed: 'Completada',
      cancelled: 'Cancelada'
    };
    return labels[status] || 'Desconocido';
  };

  return (
    <div className="space-y-6">
      
      {/* ========== ESTADO DE LA RESERVA ========== */}
      <div className="text-center">
        <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium border-2 ${getStatusColor(reservation.status)}`}>
          {getStatusLabel(reservation.status)}
        </span>
      </div>

      {/* ========== ID DE RESERVA ========== */}
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <p className="text-sm text-gray-600 mb-1">ID de Reserva</p>
        <p className="font-mono font-bold text-gray-900">{reservation.id}</p>
      </div>

      {/* ========== UBICACIÓN Y VEHÍCULO ========== */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        {/* Ubicación */}
        <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
          <div className="flex items-center gap-2 mb-2">
            <MapPin className="w-5 h-5 text-purple-600" />
            <h3 className="font-bold text-gray-900">Ubicación</h3>
          </div>
          <p className="text-gray-700">{reservation.location}</p>
          <p className="text-sm text-gray-600 mt-1">
            Espacio: {reservation.space}
          </p>
        </div>

        {/* Vehículo */}
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <Car className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-gray-900">Vehículo</h3>
          </div>
          <p className="text-gray-700 font-mono">{reservation.vehicle.plate}</p>
          <p className="text-sm text-gray-600 mt-1">
            {reservation.vehicle.brand} {reservation.vehicle.model}
          </p>
        </div>
      </div>

      {/* ========== DETALLES DE TIEMPO ========== */}
      <div className="bg-white rounded-lg border-2 border-gray-200 p-6">
        <h3 className="font-bold text-gray-900 mb-4">Detalles de Tiempo</h3>
        
        <div className="space-y-3">
          {/* Fecha */}
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Fecha</p>
              <p className="font-medium text-gray-900">{reservation.date}</p>
            </div>
          </div>

          {/* Horario */}
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Horario</p>
              <p className="font-medium text-gray-900">
                {reservation.startTime} - {reservation.endTime}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ========== INFORMACIÓN DEL USUARIO ========== */}
      <div className="bg-white rounded-lg border-2 border-gray-200 p-6">
        <h3 className="font-bold text-gray-900 mb-4">Información del Usuario</h3>
        
        <div className="space-y-3">
          {/* Nombre */}
          <div className="flex items-center gap-3">
            <User className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Nombre</p>
              <p className="font-medium text-gray-900">{reservation.user.name}</p>
            </div>
          </div>

          {/* Email */}
          <div className="flex items-center gap-3">
            <Mail className="w-5 h-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-600">Email</p>
              <p className="font-medium text-gray-900">{reservation.user.email}</p>
            </div>
          </div>

          {/* Teléfono (opcional) */}
          {reservation.user.phone && (
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-gray-400" />
              <div>
                <p className="text-sm text-gray-600">Teléfono</p>
                <p className="font-medium text-gray-900">{reservation.user.phone}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ========== NOTAS ADICIONALES ========== */}
      {reservation.notes && (
        <div className="bg-yellow-50 rounded-lg border border-yellow-200 p-4">
          <h4 className="font-medium text-yellow-900 mb-2">Notas</h4>
          <p className="text-sm text-yellow-800">{reservation.notes}</p>
        </div>
      )}

      {/* ========== BOTONES DE ACCIÓN ========== */}
      {reservation.status === 'active' && (
        <div className="flex gap-3">
          <button
            onClick={onEdit}
            className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            Modificar Reserva
          </button>
          <button
            onClick={onCancel}
            className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
          >
            Cancelar Reserva
          </button>
        </div>
      )}

      {/* ========== INFORMACIÓN DE CREACIÓN ========== */}
      <div className="text-center text-sm text-gray-500 pt-4 border-t">
        Creada el {new Date(reservation.createdAt).toLocaleString('es-CO')}
      </div>
    </div>
  );
};

export default ReservationDetails;