import React, { useState, useEffect } from 'react';
import { Car, Plus, Edit2, Trash2, X, Check } from 'lucide-react';
import { collection, addDoc, getDocs, query, where, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const VehicleManagement = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [formData, setFormData] = useState({
    plate: '',
    brand: '',
    model: '',
    year: '',
    color: '',
    type: 'carro'
  });
  const [errors, setErrors] = useState({});

  // Cargar vehículos al montar
  useEffect(() => {
    if (user) {
      loadVehicles();
    }
  }, [user]);

  const loadVehicles = async () => {
    try {
      setLoading(true);
      console.log('🔍 Cargando vehículos para usuario:', user.uid);
      
      const q = query(collection(db, 'vehicles'), where('userId', '==', user.uid));
      const querySnapshot = await getDocs(q);
      
      const vehiclesData = [];
      querySnapshot.forEach((doc) => {
        vehiclesData.push({
          id: doc.id,
          ...doc.data()
        });
      });
      
      console.log('✅ Vehículos cargados:', vehiclesData.length);
      setVehicles(vehiclesData);
    } catch (error) {
      console.error('❌ Error cargando vehículos:', error);
      toast.error('Error al cargar vehículos');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Limpiar error del campo
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};
    
    if (!formData.plate.trim()) {
      newErrors.plate = 'La placa es requerida';
    } else if (formData.plate.trim().length < 3) {
      newErrors.plate = 'Placa inválida';
    }
    
    if (!formData.brand.trim()) {
      newErrors.brand = 'La marca es requerida';
    }
    
    if (!formData.model.trim()) {
      newErrors.model = 'El modelo es requerido';
    }
    
    if (!formData.year) {
      newErrors.year = 'El año es requerido';
    } else if (formData.year < 1900 || formData.year > new Date().getFullYear() + 1) {
      newErrors.year = 'Año inválido';
    }
    
    if (!formData.color.trim()) {
      newErrors.color = 'El color es requerido';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    console.log('🚀 Iniciando guardado de vehículo');
    console.log('📋 Datos del formulario:', formData);
    
    if (!validate()) {
      console.log('❌ Validación fallida');
      toast.error('Por favor completa todos los campos');
      return;
    }

    setSaving(true);

    try {
      const vehicleData = {
        plate: formData.plate.toUpperCase().trim(),
        brand: formData.brand.trim(),
        model: formData.model.trim(),
        year: parseInt(formData.year),
        color: formData.color.trim(),
        type: formData.type,
        userId: user.uid,
        userEmail: user.email,
        createdAt: new Date().toISOString(),
        active: true
      };

      console.log('💾 Guardando en Firestore:', vehicleData);

      if (editingVehicle) {
        // Actualizar vehículo existente
        await updateDoc(doc(db, 'vehicles', editingVehicle.id), vehicleData);
        console.log('✅ Vehículo actualizado');
        toast.success('Vehículo actualizado correctamente');
      } else {
        // Crear nuevo vehículo
        const docRef = await addDoc(collection(db, 'vehicles'), vehicleData);
        console.log('✅ Vehículo creado con ID:', docRef.id);
        toast.success('¡Vehículo agregado exitosamente! 🚗');
      }

      // Cerrar modal y recargar lista
      handleCloseModal();
      await loadVehicles();
      
    } catch (error) {
      console.error('❌ Error completo:', error);
      console.error('Código:', error.code);
      console.error('Mensaje:', error.message);
      
      if (error.code === 'permission-denied') {
        toast.error('Sin permisos. Verifica las reglas de Firebase');
      } else {
        toast.error('Error al guardar vehículo');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (vehicle) => {
    console.log('✏️ Editando vehículo:', vehicle);
    setEditingVehicle(vehicle);
    setFormData({
      plate: vehicle.plate,
      brand: vehicle.brand,
      model: vehicle.model,
      year: vehicle.year.toString(),
      color: vehicle.color,
      type: vehicle.type
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (vehicleId) => {
    if (!window.confirm('¿Estás seguro de eliminar este vehículo?')) {
      return;
    }

    try {
      console.log('🗑️ Eliminando vehículo:', vehicleId);
      await deleteDoc(doc(db, 'vehicles', vehicleId));
      toast.success('Vehículo eliminado');
      console.log('✅ Vehículo eliminado');
      loadVehicles();
    } catch (error) {
      console.error('❌ Error eliminando:', error);
      toast.error('Error al eliminar vehículo');
    }
  };

  const handleOpenModal = () => {
    console.log('🔓 Abriendo modal');
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    console.log('🔒 Cerrando modal');
    setIsModalOpen(false);
    setEditingVehicle(null);
    setFormData({
      plate: '',
      brand: '',
      model: '',
      year: '',
      color: '',
      type: 'carro'
    });
    setErrors({});
  };

  const vehicleTypes = [
    { value: 'carro', label: '🚗 Carro' },
    { value: 'moto', label: '🏍️ Moto' },
    { value: 'bicicleta', label: '🚲 Bicicleta' }
  ];

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="text-center py-12">
          <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando vehículos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">Mis Vehículos</h2>
          <p className="text-sm text-gray-600">Gestiona tus vehículos registrados</p>
        </div>
        
        <button
          onClick={handleOpenModal}
          type="button"
          className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium shadow-lg hover:shadow-xl"
        >
          <Plus className="w-5 h-5" />
          Agregar Vehículo
        </button>
      </div>

      {/* Lista de vehículos */}
      {vehicles.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <Car className="w-20 h-20 mx-auto mb-4 text-gray-300" />
          <p className="text-xl font-medium mb-2">No tienes vehículos registrados</p>
          <p className="text-sm mb-6">Agrega un vehículo para poder usar el parqueadero</p>
          <button
            onClick={handleOpenModal}
            className="inline-flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
          >
            <Plus className="w-5 h-5" />
            Agregar mi primer vehículo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vehicles.map((vehicle) => (
            <div key={vehicle.id} className="border-2 border-gray-200 rounded-xl p-4 hover:border-purple-400 hover:shadow-lg transition-all">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center">
                    <Car className="w-7 h-7 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-bold text-xl text-gray-900">{vehicle.plate}</p>
                    <p className="text-sm text-gray-600 capitalize">{vehicle.type}</p>
                  </div>
                </div>
                
                <div className="flex gap-1">
                  <button
                    onClick={() => handleEdit(vehicle)}
                    className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors"
                    title="Editar"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(vehicle.id)}
                    className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                    title="Eliminar"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2 text-sm bg-gray-50 rounded-lg p-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Marca:</span>
                  <span className="font-medium text-gray-900">{vehicle.brand}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Modelo:</span>
                  <span className="font-medium text-gray-900">{vehicle.model}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Año:</span>
                  <span className="font-medium text-gray-900">{vehicle.year}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Color:</span>
                  <span className="font-medium text-gray-900 capitalize">{vehicle.color}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Header del Modal */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center rounded-t-2xl">
              <h3 className="text-2xl font-bold text-gray-900">
                {editingVehicle ? 'Editar Vehículo' : 'Agregar Vehículo'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            {/* Formulario */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Placa */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Placa *
                </label>
                <input
                  type="text"
                  name="plate"
                  value={formData.plate}
                  onChange={handleChange}
                  placeholder="ABC123"
                  maxLength={10}
                  className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 uppercase text-lg font-bold ${
                    errors.plate ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-purple-500'
                  }`}
                />
                {errors.plate && <p className="mt-2 text-sm text-red-600 font-medium">{errors.plate}</p>}
              </div>

              {/* Tipo */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Tipo de vehículo *
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 text-lg"
                >
                  {vehicleTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              {/* Marca y Modelo */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Marca *</label>
                  <input
                    type="text"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    placeholder="Toyota"
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 ${
                      errors.brand ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-purple-500'
                    }`}
                  />
                  {errors.brand && <p className="mt-2 text-sm text-red-600 font-medium">{errors.brand}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Modelo *</label>
                  <input
                    type="text"
                    name="model"
                    value={formData.model}
                    onChange={handleChange}
                    placeholder="Corolla"
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 ${
                      errors.model ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-purple-500'
                    }`}
                  />
                  {errors.model && <p className="mt-2 text-sm text-red-600 font-medium">{errors.model}</p>}
                </div>
              </div>

              {/* Año y Color */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Año *</label>
                  <input
                    type="number"
                    name="year"
                    value={formData.year}
                    onChange={handleChange}
                    placeholder="2020"
                    min="1900"
                    max={new Date().getFullYear() + 1}
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 ${
                      errors.year ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-purple-500'
                    }`}
                  />
                  {errors.year && <p className="mt-2 text-sm text-red-600 font-medium">{errors.year}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Color *</label>
                  <input
                    type="text"
                    name="color"
                    value={formData.color}
                    onChange={handleChange}
                    placeholder="Negro"
                    className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 ${
                      errors.color ? 'border-red-300 focus:ring-red-500' : 'border-gray-300 focus:ring-purple-500'
                    }`}
                  />
                  {errors.color && <p className="mt-2 text-sm text-red-600 font-medium">{errors.color}</p>}
                </div>
              </div>

              {/* Botones */}
              <div className="flex gap-3 pt-6">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-purple-600 to-purple-700 text-white rounded-xl hover:from-purple-700 hover:to-purple-800 transition-all font-bold text-lg shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <>
                      <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Guardando...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-6 h-6" />
                      {editingVehicle ? 'Actualizar' : 'Agregar Vehículo'}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="px-6 py-4 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors font-bold text-lg disabled:opacity-50"
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VehicleManagement;