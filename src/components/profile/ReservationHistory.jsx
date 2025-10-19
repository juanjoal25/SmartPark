import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Car, Filter } from 'lucide-react';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const ReservationHistory = () => {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, active, completed, cancelled

  useEffect(() => {
    if (user) {
      loadReservations();
    }
  }, [user, filter]);

  const loadReservations = async () => {
    try {
      setLoading(true);
      
      let q = query(
        collection(db, 'reservations'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      
      const reservationsData = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        reservationsData.push({
          id: doc.id,
          ...data
        });
      });
      
      // Filtrar por estado
      let filtered = reservationsData;
      if (filter !== 'all') {
        filtered = reservationsData.filter(r => r.status === filter);
      }
      
      console.log('✅ Reservas cargadas:', filtered);
      setReservations(filtered);
    } catch (error) {
      console.error('❌ Error cargando reservas:', error);
      
      // Si el error es porque no existe el índice, mostrar mensaje más amigable
      if (error.code === 'failed-precondition') {
        toast.error('Configurando base de datos... Intenta de nuevo en unos segundos');
      } else {
        toast.error('Error al cargar reservas');
      }
    } finally {
      setLoading(false);
    }
  };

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
      active: 'Activa',
      completed: 'Completada',
      cancelled: 'Cancelada'
    };
    return labels[status] || 'Desconocido';
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600">Cargando reservas...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Historial de Reservas</h2>
          <p className="text-sm text-gray-600">Todas tus reservas de parqueo</p>
        </div>
        
        {/* Filtros */}
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-gray-500" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">Todas</option>
            <option value="active">Activas</option>
            <option value="completed">Completadas</option>
            <option value="cancelled">Canceladas</option>
          </select>
        </div>
      </div>

      {reservations.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p className="text-lg font-medium mb-2">
            {filter === 'all' ? 'No tienes reservas' : `No tienes reservas ${getStatusLabel(filter).toLowerCase()}s`}
          </p>
          <p className="text-sm">Las reservas que hagas aparecerán aquí</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reservations.map((reservation) => (
            <div key={reservation.id} className="bg-white border-2 border-gray-200 rounded-lg p-6 hover:border-purple-400 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(reservation.status)}`}>
                      {getStatusLabel(reservation.status)}
                    </span>
                    <span className="text-sm text-gray-500">
                      ID: {reservation.id.substring(0, 8)}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">{reservation.location || 'Ubicación no especificada'}</h3>
                </div>
                
                <div className="text-right">
                  <p className="text-sm text-gray-600">Reservado el</p>
                  <p className="font-medium text-gray-900">
                    {new Date(reservation.createdAt).toLocaleDateString('es-CO')}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Fecha</p>
                    <p className="font-medium text-gray-900">{reservation.date || 'No especificada'}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Horario</p>
                    <p className="font-medium text-gray-900">
                      {reservation.startTime || '--:--'} - {reservation.endTime || '--:--'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Car className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-600">Vehículo</p>
                    <p className="font-medium text-gray-900">
                      {reservation.vehicle?.plate || 'No especificado'}
                    </p>
                  </div>
                </div>
              </div>

              {reservation.notes && (
                <div className="mt-4 pt-4 border-t">
                  <p className="text-sm text-gray-600 mb-1">Notas:</p>
                  <p className="text-gray-900">{reservation.notes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReservationHistory;