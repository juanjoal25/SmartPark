import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { getDatabase, connectDatabaseEmulator } from 'firebase/database';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL
};

// Verificar que la configuración esté completa
const requiredKeys = ['apiKey', 'authDomain', 'projectId', 'appId'];
const missingKeys = requiredKeys.filter(key => !firebaseConfig[key]);

if (missingKeys.length > 0) {
  console.error('⚠️ Configuración de Firebase incompleta. Faltan:', missingKeys);
  throw new Error(`Firebase config missing: ${missingKeys.join(', ')}`);
}

// Inicializar Firebase
let app;
try {
  app = initializeApp(firebaseConfig);
  console.log('✅ Firebase inicializado correctamente');
} catch (error) {
  console.error('❌ Error al inicializar Firebase:', error);
  throw error;
}

// Exportar servicios
export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app);

// Solo para desarrollo: usar emuladores si están disponibles
if (import.meta.env.DEV && window.location.hostname === 'localhost') {
  console.log('🔧 Modo desarrollo detectado');
  
  // Descomentar si usas emuladores de Firebase
  // try {
  //   connectAuthEmulator(auth, 'http://localhost:9099');
  //   connectFirestoreEmulator(db, 'localhost', 8080);
  //   connectDatabaseEmulator(rtdb, 'localhost', 9000);
  //   console.log('🔧 Conectado a emuladores de Firebase');
  // } catch (error) {
  //   console.log('⚠️ No se pudo conectar a emuladores:', error.message);
  // }
}

export default app;