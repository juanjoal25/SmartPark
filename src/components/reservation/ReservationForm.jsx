import React, { useState } from 'react';
import { Calendar, Clock, Car, MapPin, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const ReservationForm = ({ cellData, onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    date: '',
    startTime: '',
    endTime: '',
    vehicle: '',
    notes: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Mock data - En producción, esto vendría de la base de datos
  const vehicles = [
    { id: '1', plate: 'ABC123', type: 'Carro' },
    { id: '2', plate: 'XYZ789', type: 'Moto' }
  ];

  // Obtener fecha mínima (hoy)
  const today = new Date().toISOString().split('T')[0];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Limpiar error del campo al escribir
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    
    // Validar fecha
    if (!formData.date) {
      newErrors.date = 'La fecha es requerida';
    } else {
      const selectedDate = new Date(formData.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDate < today) {
        newErrors.date = 'No puedes reservar en fechas pasadas';
      }
    }
    
    // Validar hora de inicio
    if (!formData.startTime) {
      newErrors.startTime = 'La hora de inicio es requerida';
    }
    
    // Validar hora de fin
    if (!formData.endTime) {
      newErrors.endTime = 'La hora de fin es requerida';
    } else if (formData.startTime && formData.endTime <= formData.startTime) {
      newErrors.endTime = 'Debe ser posterior a la hora de inicio';
    }
    
    // Validar vehículo
    if (!formData.vehicle) {
      newErrors.vehicle = 'Selecciona un vehículo';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    setLoading(true);
    
    try {
      // Simulación de guardado - En producción, guardar en Firebase
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success('Reserva creada exitosamente');
      onSubmit?.(formData);
    } catch (error) {
      toast.error('Error al crear reserva');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* ========== INFORMACIÓN DEL ESPACIO ========== */}
      <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
        <div className="flex items-center gap-3 mb-3">
          <MapPin className="w-5 h-5 text-purple-600" />
          <div>
            <h3 className="font-bold text-gray-900">Espacio Seleccionado</h3>
            <p className="text-sm text-gray-600">{cellData?.id}</p>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="text-gray-600">Tipo:</span>
            <span className="ml-2 font-medium capitalize">{cellData?.tipo}</span>
          </div>
          <div>
            <span className="text-gray-600">Piso:</span>
            <span className="ml-2 font-medium">{cellData?.floor || 'N/A'}</span>
          </div>
        </div>
      </div>

      {/* ========== FECHA DE RESERVA ========== */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <Calendar className="w-4 h-4 inline mr-2" />
          Fecha de reserva *
        </label>
        <input
          type="date"
          name="date"
          value={formData.date}
          onChange={handleChange}
          min={today}
          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
            errors.date
              ? 'border-red-300 focus:ring-red-500'
              : 'border-gray-300 focus:ring-purple-500'
          }`}
        />
        {errors.date && (
          <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.date}
          </p>
        )}
      </div>

      {/* ========== RANGO DE HORAS ========== */}
      <div className="grid grid-cols-2 gap-4">
        {/* Hora de inicio */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Clock className="w-4 h-4 inline mr-2" />
            Hora de inicio *
          </label>
          <input
            type="time"
            name="startTime"
            value={formData.startTime}
            onChange={handleChange}
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
              errors.startTime
                ? 'border-red-300 focus:ring-red-500'
                : 'border-gray-300 focus:ring-purple-500'
            }`}
          />
          {errors.startTime && (
            <p className="mt-1 text-sm text-red-600">{errors.startTime}</p>
          )}
        </div>

        {/* Hora de fin */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Clock className="w-4 h-4 inline mr-2" />
            Hora de fin *
          </label>
          <input
            type="time"
            name="endTime"
            value={formData.endTime}
            onChange={handleChange}
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
              errors.endTime
                ? 'border-red-300 focus:ring-red-500'
                : 'border-gray-300 focus:ring-purple-500'
            }`}
          />
          {errors.endTime && (
            <p className="mt-1 text-sm text-red-600">{errors.endTime}</p>
          )}
        </div>
      </div>

      {/* ========== SELECCIÓN DE VEHÍCULO ========== */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <Car className="w-4 h-4 inline mr-2" />
          Vehículo *
        </label>
        <select
          name="vehicle"
          value={formData.vehicle}
          onChange={handleChange}
          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
            errors.vehicle
              ? 'border-red-300 focus:ring-red-500'
              : 'border-gray-300 focus:ring-purple-500'
          }`}
        >
          <option value="">Selecciona un vehículo</option>
          {vehicles.map(vehicle => (
            <option key={vehicle.id} value={vehicle.id}>
              {vehicle.plate} - {vehicle.type}
            </option>
          ))}
        </select>
        
        {errors.vehicle && (
          <p className="mt-1 text-sm text-red-600 flex items-center gap-1">
            <AlertCircle className="w-4 h-4" />
            {errors.vehicle}
          </p>
        )}
        
        {vehicles.length === 0 && (
          <p className="mt-1 text-sm text-yellow-600">
            No tienes vehículos registrados. Agrega uno en tu perfil.
          </p>
        )}
      </div>

      {/* ========== NOTAS ADICIONALES ========== */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Notas adicionales (opcional)
        </label>
        <textarea
          name="notes"
          value={formData.notes}
          onChange={handleChange}
          rows={3}
          placeholder="Agrega cualquier nota o comentario sobre tu reserva..."
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
        />
      </div>

      {/* ========== RESUMEN DE RESERVA ========== */}
      {formData.date && formData.startTime && formData.endTime && (
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <h4 className="font-medium text-blue-900 mb-2">Resumen de reserva</h4>
          <div className="space-y-1 text-sm text-blue-800">
            <p>📅 {new Date(formData.date).toLocaleDateString('es-CO', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</p>
            <p>🕐 {formData.startTime} - {formData.endTime}</p>
            <p>📍 {cellData?.id} - Bloque 18</p>
            {formData.vehicle && (
              <p>🚗 {vehicles.find(v => v.id === formData.vehicle)?.plate}</p>
            )}
          </div>
        </div>
      )}

      {/* ========== BOTONES DE ACCIÓN ========== */}
      <div className="flex gap-3 pt-4">
        <button
          type="submit"
          disabled={loading || vehicles.length === 0}
          className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Creando reserva...</span>
            </div>
          ) : (
            'Confirmar Reserva'
          )}
        </button>
        
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
};

export default ReservationForm;