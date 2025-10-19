import { 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword,
    signOut,
    updateProfile
  } from 'firebase/auth';
  import { doc, setDoc } from 'firebase/firestore';
  import { auth, db } from './firebase';
  
  export const login = async (email, password) => {
    return await signInWithEmailAndPassword(auth, email, password);
  };
  
  export const register = async (email, password, userData) => {
    try {
      // Crear usuario en Authentication
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Actualizar perfil
      await updateProfile(user, {
        displayName: `${userData.firstName} ${userData.lastName}`
      });
      
      // IMPORTANTE: Crear documento en Firestore
      await setDoc(doc(db, 'users', user.uid), {
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: email,
        phone: userData.phone || '',
        address: '',
        city: '',
        role: 'user',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        active: true
      });
      
      console.log('✅ Usuario creado en Firestore:', user.uid);
      
      return user;
    } catch (error) {
      console.error('❌ Error en registro:', error);
      throw error;
    }
  };
  
  export const logout = async () => {
    return await signOut(auth);
  };