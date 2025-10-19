import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, MapPin, Calendar, Edit2, Save, X } from 'lucide-react';
import { doc, getDoc, updateDoc, setDoc } from 'firebase/firestore';
import { updateProfile } from 'firebase/auth';
import { db, auth } from '../../services/firebase';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const UserProfile = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    address: '',
    city: ''
  });

  useEffect(() => {
    if (user) {
      loadUserData();
    }
  }, [user]);

  const loadUserData = async () => {
    try {
      setLoading(true);
      const userDocRef = doc(db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        const data = userDoc.data();
        setUserData(data);
        setFormData({
          firstName: data.firstName || '',
          lastName: data.lastName || '',
          phone: data.phone || '',
          address: data.address || '',
          city: data.city || ''
        });
      } else {
        // Crear documento si no existe
        console.log('⚠️ Documento no existe, creando...');
        
        const displayNameParts = user.displayName?.split(' ') || ['Usuario'];
        const newUserData = {
          firstName: displayNameParts[0] || 'Usuario',
          lastName: displayNameParts.slice(1).join(' ') || '',
          email: user.email,
          phone: '',
          address: '',
          city: '',
          role: 'user',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          active: true
        };
        
        await setDoc(userDocRef, newUserData);
        
        console.log('✅ Documento de usuario creado');
        setUserData(newUserData);
        setFormData({
          firstName: newUserData.firstName,
          lastName: newUserData.lastName,
          phone: '',
          address: '',
          city: ''
        });
        
        toast.success('Perfil inicializado');
      }
    } catch (error) {
      console.error('❌ Error cargando perfil:', error);
      toast.error('Error al cargar perfil');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await updateDoc(doc(db, 'users', user.uid), {
        ...formData,
        updatedAt: new Date().toISOString()
      });

      await updateProfile(auth.currentUser, {
        displayName: `${formData.firstName} ${formData.lastName}`
      });

      toast.success('Perfil actualizado');
      setIsEditing(false);
      loadUserData();
    } catch (error) {
      console.error('Error actualizando:', error);
      toast.error('Error al actualizar');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    loadUserData();
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p>Cargando perfil...</p>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error al cargar perfil</p>
        <button onClick={loadUserData} className="mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg">
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between mb-6">
        <h2 className="text-2xl font-bold">Información Personal</h2>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
          >
            <Edit2 className="w-5 h-5" />
            Editar
          </button>
        )}
      </div>

      {isEditing ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              name="firstName"
              placeholder="Nombre"
              value={formData.firstName}
              onChange={handleChange}
              required
              className="px-4 py-2 border rounded-lg"
            />
            <input
              type="text"
              name="lastName"
              placeholder="Apellido"
              value={formData.lastName}
              onChange={handleChange}
              required
              className="px-4 py-2 border rounded-lg"
            />
          </div>
          <input
            type="tel"
            name="phone"
            placeholder="Teléfono"
            value={formData.phone}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-lg"
          />
          <input
            type="text"
            name="address"
            placeholder="Dirección"
            value={formData.address}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-lg"
          />
          <input
            type="text"
            name="city"
            placeholder="Ciudad"
            value={formData.city}
            onChange={handleChange}
            className="w-full px-4 py-2 border rounded-lg"
          />
          <div className="flex gap-3">
            <button type="submit" disabled={loading} className="flex-1 py-3 bg-green-600 text-white rounded-lg">
              {loading ? 'Guardando...' : 'Guardar'}
            </button>
            <button type="button" onClick={handleCancel} className="px-6 py-3 bg-gray-200 rounded-lg">
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-4 pb-4 border-b">
            <div className="w-16 h-16 bg-purple-600 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-bold">{userData.firstName} {userData.lastName}</h3>
              <p className="text-gray-600">{user.email}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-600">Teléfono</p>
              <p className="font-medium">{userData.phone || 'No registrado'}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Ciudad</p>
              <p className="font-medium">{userData.city || 'No registrada'}</p>
            </div>
            <div className="col-span-2">
              <p className="text-sm text-gray-600">Dirección</p>
              <p className="font-medium">{userData.address || 'No registrada'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfile;